// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vite-plus/test'
import { lockStudio, unlockStudio } from '../../../buildtools/deploy/cloudflare/access.ts'
import { addressOf, previewsOf } from '../../../buildtools/deploy/cloudflare/pages.ts'
import { lockedHost, projectSettings, studioBuildEnv, whichStudio } from '../../../buildtools/deploy/cloudflare/which.ts'
import { SITES, buildSite, siteProblems } from '../../../buildtools/deploy/sites.ts'

const CLI = fileURLToPath(new URL('../../../buildtools/deploy/cli.ts', import.meta.url))

/** Runs `vp run deploy` with these arguments and only these variables, as far as it gets before it would reach Cloudflare. */
function deploy(args, variables = {}) {
  const { status, stdout, stderr } = spawnSync('node', [CLI, ...args], { encoding: 'utf8', env: { PATH: process.env.PATH, ...variables } })
  return { status, said: stderr, printed: stdout }
}

const LOGIN = { CLOUDFLARE_API_TOKEN: 'token', CLOUDFLARE_ACCOUNT_ID: 'account' }

/** Cloudflare's Access API, in memory: what `call` is given, and the applications and policies it keeps. */
function accessApi() {
  const kept: Record<'apps' | 'policies', any[]> = { apps: [], policies: [] }
  let made = 0
  async function call(method, path, body) {
    const [, kind, id] = /^\/access\/(apps|policies)(?:\/(.+))?$/.exec(path)! as unknown as [string, 'apps' | 'policies', string | undefined]
    const list = kept[kind]
    const at = list.findIndex((item) => item.id === id)
    if (method === 'GET') return list
    if (method === 'DELETE') return void list.splice(at, 1)
    const item = { ...body, id: id ?? `${kind}-${++made}`, aud: `aud-${body.name}` }
    if (method === 'PUT') list[at] = item
    else list.push(item)
    return item
  }
  return { call, kept }
}

const LOCK = { host: 'curlytail.pages.dev', lockName: 'Curlytail studio', emails: ['editor@example.com'] }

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

  it('says the studio isn’t deployed to AWS yet, and why', () => {
    expect(deploy(['studio', '--provider', 'aws'])).toMatchObject({ status: 1, said: expect.stringContaining('#56') })
  })

  it('stops and names the variable it’s missing, before anything else', () => {
    const { status, said } = deploy(['studio'])
    expect(status).toBe(1)
    expect(said).toContain("CLOUDFLARE_API_TOKEN isn't set")
  })

  it('never deploys without someone to let in', () => {
    const { status, said } = deploy(['studio'], LOGIN)
    expect(status).toBe(1)
    expect(said).toContain("ACCESS_EMAIL isn't set")
  })

  it('wants both halves of a service token, or neither', () => {
    const { status, said } = deploy(['studio'], { ...LOGIN, ACCESS_EMAIL: 'editor@example.com', CF_ACCESS_CLIENT_ID: 'id' })
    expect(status).toBe(1)
    expect(said).toContain('CF_ACCESS_CLIENT_SECRET')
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

  it('puts every preview in the previews bucket, never the live studio’s, under one lock of its own', () => {
    const preview = whichStudio({ branch: 'feat/dark-mode' })
    expect(preview).toMatchObject({ branch: 'feat/dark-mode', isLive: false, environment: 'preview', bucket: 'curlytail-studio-previews' })
    expect(preview.lockName).not.toBe(whichStudio().lockName)
  })

  it('locks the live address, or every preview’s under it at once', () => {
    expect(lockedHost(whichStudio(), 'curlytail.pages.dev')).toBe('curlytail.pages.dev')
    expect(lockedHost(whichStudio({ branch: 'feat/x' }), 'curlytail.pages.dev')).toBe('*.curlytail.pages.dev')
  })

  it('gives the project its bucket and what to check Access’s token against, and previews their own folders', () => {
    const access = { teamDomain: 'team.cloudflareaccess.com', audience: 'aud' }
    expect(projectSettings(whichStudio(), access)).toEqual({
      r2_buckets: { LIBRARIES: { name: 'curlytail-studio' } },
      env_vars: {
        ACCESS_TEAM_DOMAIN: { type: 'plain_text', value: 'team.cloudflareaccess.com' },
        ACCESS_AUD: { type: 'plain_text', value: 'aud' },
        STUDIO_PREVIEW: null,
      },
    })
    expect(projectSettings(whichStudio({ branch: 'feat/x' }), access).env_vars.STUDIO_PREVIEW).toEqual({ type: 'plain_text', value: 'true' })
  })
})

describe('the Access lock', () => {
  it('lets in the studio’s editors, lets what’s published through, and answers what the server checks against', async () => {
    const { call, kept } = accessApi()
    const audience = await lockStudio(call, LOCK)
    expect(audience).toBe('aud-Curlytail studio')
    expect(kept.apps.map((app) => app.domain)).toEqual(['curlytail.pages.dev', 'curlytail.pages.dev/published/*'])
    const editors = kept.policies.find((policy) => policy.name.endsWith('its editors'))
    expect(editors).toMatchObject({ decision: 'allow', include: [{ email: { email: 'editor@example.com' } }] })
    expect(kept.policies.find((policy) => policy.name.endsWith('published'))).toMatchObject({ decision: 'bypass' })
  })

  it('lets a service token in too, when there is one, and updates rather than doubles when run again', async () => {
    const { call, kept } = accessApi()
    await lockStudio(call, LOCK)
    await lockStudio(call, { ...LOCK, serviceToken: 'token-id' })
    expect(kept.apps).toHaveLength(2)
    expect(kept.apps[0].policies).toHaveLength(2)
    expect(kept.policies.find((policy) => policy.name.endsWith('its scripts'))).toMatchObject({ decision: 'non_identity' })
  })

  it('takes the lock away again, applications and policies', async () => {
    const { call, kept } = accessApi()
    await lockStudio(call, LOCK)
    await unlockStudio(call, LOCK)
    expect(kept).toEqual({ apps: [], policies: [] })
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

  it('builds the studio to open the stories app’s install first', () => {
    expect(studioBuildEnv()).toEqual({ VITE_APP_ADDRESS: 'https://curlytail-app.pages.dev/curlytail' })
  })

  it('lists the stories app, reading its widgets from the studio’s /published/stories/, its install naming that studio and checked', () => {
    expect(SITES.app).toEqual({
      folder: 'examples/stories/apps/feed',
      build: ['vp', 'build'],
      output: 'dist',
      project: 'curlytail-app',
      env: { VITE_PUBLISHED: 'https://curlytail.pages.dev/published/stories/', STUDIO: 'https://curlytail.pages.dev' },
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
