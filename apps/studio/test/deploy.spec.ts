// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vite-plus/test'
import { addressOf, previewsOf } from '../../../buildtools/deploy/cloudflare/pages.ts'
import { projectSettings, studioBuildEnv, whichStudio } from '../../../buildtools/deploy/cloudflare/which.ts'
import { SITES, buildSite, siteProblems } from '../../../buildtools/deploy/sites.ts'

const CLI = fileURLToPath(new URL('../../../buildtools/deploy/cli.ts', import.meta.url))

/** Runs `vp run deploy` with these arguments and only these variables, as far as it gets before it would reach Cloudflare. */
function deploy(args, variables = {}) {
  const { status, stdout, stderr } = spawnSync('node', [CLI, ...args], { encoding: 'utf8', env: { PATH: process.env.PATH, ...variables } })
  return { status, said: stderr, printed: stdout }
}

const LOGIN = { CLOUDFLARE_API_TOKEN: 'token', CLOUDFLARE_ACCOUNT_ID: 'account' }

describe('the deploy command', () => {
  it('says how it’s used when given no command, and stops at one it doesn’t know', () => {
    expect(deploy([])).toMatchObject({ status: 0, printed: expect.stringContaining('studio --branch feat/x') })
    expect(deploy(['launch'])).toMatchObject({ status: 1, said: expect.stringContaining('No command "launch"') })
    expect(deploy(['studio', '--colour'])).toMatchObject({ status: 1, said: expect.stringContaining('--colour') })
  })

  it('deploys where --provider or DEPLOY_PROVIDER says, Cloudflare when neither does, and no provider it doesn’t know', () => {
    expect(deploy([]).printed).toContain('for Cloudflare')
    expect(deploy(['--provider', 'aws']).printed).toContain('AWS_ACCESS_KEY_ID')
    expect(deploy([], { DEPLOY_PROVIDER: 'aws' }).printed).toContain('for AWS')
    expect(deploy(['studio', '--provider', 'nowhere'])).toMatchObject({ status: 1, said: expect.stringContaining('No provider called "nowhere"') })
  })

  it('says the studio isn’t deployed to AWS, and how to run it there', () => {
    expect(deploy(['studio', '--provider', 'aws'])).toMatchObject({ status: 1, said: expect.stringContaining('serveStudio') })
  })

  it('stops and names the variable it’s missing, before anything else', () => {
    const { status, said } = deploy(['studio'])
    expect(status).toBe(1)
    expect(said).toContain("CLOUDFLARE_API_TOKEN isn't set")
  })

  it('never prunes the live studio, only a preview named by --branch', () => {
    const { status, said } = deploy(['prune', 'studio'], LOGIN)
    expect(status).toBe(1)
    expect(said).toContain('is the live studio')
  })

  it('finds a branch’s preview from the branch alone, as Prune previews does', () => {
    const { status, said } = deploy(['prune', 'studio', '--branch', 'feat/dark-mode'])
    expect(status).toBe(1)
    expect(said).toContain("CLOUDFLARE_API_TOKEN isn't set")
  })
})

describe('which studio a deploy is for', () => {
  it('is the live studio on main, in its own bucket, Pages’ production', () => {
    for (const studio of [whichStudio(), whichStudio({ branch: 'main' })])
      expect(studio).toMatchObject({ project: 'curlytail', branch: 'main', isLive: true, environment: 'production', bucket: 'curlytail-studio' })
  })

  it('puts every preview in the previews bucket, never the live studio’s', () => {
    const preview = whichStudio({ branch: 'feat/x' })
    expect([preview.bucket, preview.environment, preview.isLive]).toEqual(['curlytail-studio-previews', 'preview', false])
  })

  it('gives the project its bucket and the provider whose tokens its server lets in, each unset one removed, and previews their own folders', () => {
    const env = { OIDC_ISSUER: 'https://auth.example.com', OIDC_AUDIENCE: 'https://api.example.com', OIDC_ALLOW_DOMAINS: 'example.com' }
    const { r2_buckets, env_vars } = projectSettings(whichStudio(), env)
    expect(r2_buckets).toEqual({ LIBRARIES: { name: 'curlytail-studio' } })
    expect(env_vars).toMatchObject({
      OIDC_ISSUER: { type: 'plain_text', value: 'https://auth.example.com' },
      OIDC_AUDIENCE: { type: 'plain_text', value: 'https://api.example.com' },
      OIDC_ALLOW_DOMAINS: { type: 'plain_text', value: 'example.com' },
      OIDC_CLIENT_ID: null,
      OIDC_ALLOW_EMAILS: null,
      STUDIO_PREVIEW: null,
    })
    expect(projectSettings(whichStudio({ branch: 'feat/x' }), env).env_vars.STUDIO_PREVIEW).toEqual({ type: 'plain_text', value: 'true' })
  })
})

describe('the static sites’ deploy', () => {
  /** Pages' deployments, as its API lists them 25 to a page: `count` previews, alternating between two branches. */
  function pagesApi(count) {
    const deployments = Array.from({ length: count }, (_, index) => ({
      id: `d${index}`,
      url: `https://d${index}.curlytail-pegboard.pages.dev`,
      aliases: [`https://${index % 2 ? 'other' : 'feat-x'}.curlytail-pegboard.pages.dev`],
      deployment_trigger: { metadata: { branch: index % 2 ? 'other' : 'feat/x' } },
    }))
    return async (method, path) => {
      const page = Number(/page=(\d+)/.exec(path)![1])
      return deployments.slice((page - 1) * 25, page * 25)
    }
  }

  it('lists sites a script can deploy: each one’s folder there, and no two sharing a project', () => {
    expect(siteProblems()).toEqual([])
    expect(Object.keys(SITES)).toContain('pegboard')
    const clash = { a: { ...SITES.pegboard }, b: { ...SITES.pegboard }, c: { ...SITES.pegboard, folder: 'packages/nowhere', project: 'c' } }
    expect(siteProblems(clash)).toEqual(['c: no folder packages/nowhere', 'two sites share the project curlytail-pegboard'])
  })

  it('builds the studio to open the stories app’s install first, signing in with the provider when there is one', () => {
    expect(studioBuildEnv({})).toEqual({ VITE_APP_ADDRESS: 'https://curlytail-app.pages.dev/curlytail' })
    expect(
      studioBuildEnv({ OIDC_ISSUER: 'https://auth.example.com', OIDC_STUDIO_CLIENT_ID: 'studio', OIDC_AUDIENCE: 'https://api.example.com' }),
    ).toEqual({
      VITE_APP_ADDRESS: 'https://curlytail-app.pages.dev/curlytail',
      VITE_OIDC_ISSUER: 'https://auth.example.com',
      VITE_OIDC_CLIENT_ID: 'studio',
      VITE_OIDC_AUDIENCE: 'https://api.example.com',
    })
  })

  it('lists the stories app, reading its widgets from the studio’s /published/stories/, its install naming that studio and checked', () => {
    expect(SITES.app).toEqual({
      folder: 'examples/stories/apps/feed',
      build: ['vp', 'build'],
      output: 'dist',
      project: 'curlytail-app',
      env: { STUDIO: 'https://curlytail.pages.dev' },
      checks: ['curlytail/app.json'],
    })
  })

  it('builds a site in its folder with its env over the environment', () => {
    const folder = mkdtempSync(join(tmpdir(), 'site-'))
    const writeEnv = 'require("node:fs").writeFileSync("built.txt", process.env.VITE_PUBLISHED + " " + process.env.PATH.length)'
    try {
      buildSite({
        name: 'made-up',
        folder,
        build: ['node', '-e', writeEnv],
        output: '.',
        project: 'made-up',
        env: { VITE_PUBLISHED: 'https://studio.example.com/published/made-up/' },
      })
      expect(readFileSync(join(folder, 'built.txt'), 'utf8')).toBe(`https://studio.example.com/published/made-up/ ${process.env.PATH!.length}`)
    } finally {
      rmSync(folder, { recursive: true, force: true })
    }
  })

  it('stops and names the setting it’s missing, or a site that isn’t listed', () => {
    expect(deploy(['sites', '--branch', 'feat/x']).said).toContain("CLOUDFLARE_API_TOKEN isn't set")
    expect(deploy(['sites', 'nowhere', '--branch', 'feat/x']).said).toContain('No site called "nowhere"')
    expect(deploy(['prune', 'sites']).said).toContain('Name the branch')
  })

  it('never prunes main, the live studio and sites', () => {
    for (const which of [[], ['studio'], ['sites']]) {
      const { status, said } = deploy(['prune', ...which, '--branch', 'main'], LOGIN)
      expect(status).toBe(1)
      expect(said).toContain("main is what's live")
    }
  })

  it('finds every preview of a branch, past the first page, and none of another’s', async () => {
    const found = await previewsOf(pagesApi(60), 'curlytail-pegboard', 'feat/x')
    expect(found).toHaveLength(30)
    expect(found.every((deployment) => deployment.deployment_trigger?.metadata?.branch === 'feat/x')).toBe(true)
  })

  it('answers main at the live address, and a branch at its own', async () => {
    expect(await addressOf(pagesApi(4), 'curlytail-pegboard', 'main', 'curlytail-pegboard.pages.dev')).toBe('https://curlytail-pegboard.pages.dev')
    expect(await addressOf(pagesApi(4), 'curlytail-pegboard', 'feat/x', '')).toBe('https://feat-x.curlytail-pegboard.pages.dev')
  })
})
