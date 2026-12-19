// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vite-plus/test'
import { addressOf, previewsOf } from '../../../buildtools/deploy/cloudflare/pages.ts'
import { apiVars, branchSlug, studioAddressOf, studioBuildEnv, whichApi, whichStudio } from '../../../buildtools/deploy/cloudflare/which.ts'
import { LIVE_API, SITES, buildSite, siteProblems } from '../../../buildtools/deploy/sites.ts'
import { readStudioJson, studioJsonProblems, writeStudioJson } from '../../../buildtools/deploy/cloudflare/studioJson.ts'
import { apiForSites, liveApiAddress } from '../../../buildtools/deploy/cloudflare/workers.ts'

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

  it('never prunes the live studio or the live API, only a preview named by --branch', () => {
    expect(deploy(['prune', 'studio'], LOGIN).said).toContain('is the live studio')
    expect(deploy(['prune', 'api'], LOGIN).said).toContain('is the live API')
    expect(deploy(['prune', 'everything', '--branch', 'feat/x'], LOGIN).said).toContain('prune takes api, studio or sites')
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
})

describe('which API a deploy is for', () => {
  it('is the live API’s Worker on the live bucket, answering the live studio', () => {
    const api = whichApi()
    expect([api.worker, api.bucket, api.folder]).toEqual(['curlytail-api', 'curlytail-studio', ''])
    expect(studioAddressOf(api, 'curlytail.pages.dev')).toBe('https://curlytail.pages.dev')
  })

  it('is a Worker of a branch’s own on the previews bucket, in a folder and answering a studio named as Pages names its alias', () => {
    const api = whichApi({ branch: 'feat/Dark.Mode' })
    expect([api.worker, api.bucket, api.folder]).toEqual(['curlytail-api-feat-dark-mode', 'curlytail-studio-previews', 'feat-dark-mode'])
    expect(studioAddressOf(api, 'curlytail.pages.dev')).toBe('https://feat-dark-mode.curlytail.pages.dev')
    expect(branchSlug('fix/a-very-long-branch-name-indeed-it-is')).toBe('fix-a-very-long-branch-name')
  })

  it('tells the API its studio’s address, a preview its folder, and each sign-in setting that’s set', () => {
    const env = {
      OIDC_ISSUER: 'https://auth.example.com',
      OIDC_AUDIENCE: 'https://api.example.com',
      OIDC_ALLOW_DOMAINS: ' example.com ',
      OIDC_CLIENT_ID: '',
    }
    expect(apiVars(whichApi(), 'https://curlytail.pages.dev', env)).toEqual({
      STUDIO_ORIGINS: 'https://curlytail.pages.dev',
      OIDC_ISSUER: 'https://auth.example.com',
      OIDC_AUDIENCE: 'https://api.example.com',
      OIDC_ALLOW_DOMAINS: 'example.com',
    })
    expect(apiVars(whichApi({ branch: 'feat/x' }), 'https://feat-x.curlytail.pages.dev', {})).toEqual({
      STUDIO_ORIGINS: 'https://feat-x.curlytail.pages.dev',
      STUDIO_FOLDER: 'feat-x',
    })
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

  it('builds the studio opening the stories app’s install first, with nothing of its API or sign-in, which are its studio.json’s', () => {
    expect(studioBuildEnv()).toEqual({ VITE_APP_ADDRESS: 'https://curlytail-app.pages.dev/curlytail' })
  })

  it('lists the stories app, reading its widgets from the live API’s /published/stories/, its install naming that API and checked', () => {
    expect(SITES.app).toEqual({
      folder: 'examples/stories/apps/feed',
      build: ['vp', 'build'],
      output: 'dist',
      project: 'curlytail-app',
      env: { STUDIO: LIVE_API },
      checks: ['curlytail/app.json'],
    })
  })

  it('builds a site in its folder with its env over the environment, the live API’s address where it names it', () => {
    const folder = mkdtempSync(join(tmpdir(), 'site-'))
    const writeEnv = 'require("node:fs").writeFileSync("built.txt", process.env.VITE_PUBLISHED + " " + process.env.PATH.length)'
    try {
      buildSite(
        {
          name: 'made-up',
          folder,
          build: ['node', '-e', writeEnv],
          output: '.',
          project: 'made-up',
          env: { VITE_PUBLISHED: LIVE_API },
        },
        'https://api.example.com',
      )
      expect(readFileSync(join(folder, 'built.txt'), 'utf8')).toBe(`https://api.example.com ${process.env.PATH!.length}`)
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

describe('the studio’s studio.json, as the deploy checks and writes it', () => {
  const LIVE_API_ADDRESS = 'https://api.example.com'
  const API_ENV = { OIDC_ISSUER: 'https://auth.example.com', OIDC_AUDIENCE: 'https://api.example.com/api' }
  const FILE = { api: LIVE_API_ADDRESS, oidc: { issuer: 'https://auth.example.com', clientId: 'studio', audience: 'https://api.example.com/api' } }
  const live = { liveApi: LIVE_API_ADDRESS, isLive: true, env: API_ENV }

  it('passes the committed one when its provider is the API’s and its api the live API’s address', () => {
    expect(studioJsonProblems(FILE, live)).toEqual([])
    expect(studioJsonProblems({ ...FILE, api: `${LIVE_API_ADDRESS}/` }, live)).toEqual([])
  })

  it('refuses one with no provider filled in, so the studio never deploys with nobody to sign in, as it’s committed now', () => {
    const committed = readStudioJson(fileURLToPath(new URL('../studio.json', import.meta.url)))
    expect(typeof committed).toBe('object')
    for (const file of [committed as object, { api: LIVE_API_ADDRESS }])
      expect(studioJsonProblems(file, live)).toEqual([expect.stringContaining('names no oidc.issuer or oidc.clientId yet')])
  })

  it('names both values where the file and the API’s settings differ, and the live API’s address where its api isn’t it', () => {
    const other = {
      api: 'https://old-api.example.com',
      oidc: { ...FILE.oidc, issuer: 'https://other.example.com', audience: 'https://other.example.com/api' },
    }
    expect(studioJsonProblems(other, live)).toEqual([
      "apps/studio/studio.json's oidc.issuer is https://other.example.com, but the API's OIDC_ISSUER is https://auth.example.com.",
      "apps/studio/studio.json's oidc.audience is https://other.example.com/api, but the API's OIDC_AUDIENCE is https://api.example.com/api.",
      "apps/studio/studio.json's api is https://old-api.example.com, but the live API is at https://api.example.com.",
    ])
    expect(studioJsonProblems(other, { ...live, isLive: false })).toHaveLength(2)
  })

  it('checks the client, for a provider whose tokens carry no audience', () => {
    const noAudience = { ...FILE, oidc: { issuer: 'https://auth.example.com', clientId: 'studio' } }
    const env = { OIDC_ISSUER: 'https://auth.example.com', OIDC_CLIENT_ID: 'another' }
    expect(studioJsonProblems(noAudience, { ...live, env })).toEqual([
      expect.stringContaining('oidc.clientId is studio, but OIDC_CLIENT_ID is another'),
    ])
    expect(studioJsonProblems(noAudience, { ...live, env: { ...env, OIDC_CLIENT_ID: 'studio' } })).toEqual([])
  })

  it('writes the file into the build, a preview’s naming its own API', () => {
    const folder = mkdtempSync(join(tmpdir(), 'studio-build-'))
    try {
      writeStudioJson(FILE, folder, 'https://curlytail-api-feat-x.example.workers.dev')
      expect(JSON.parse(readFileSync(join(folder, 'studio.json'), 'utf8'))).toEqual({
        ...FILE,
        api: 'https://curlytail-api-feat-x.example.workers.dev',
      })
    } finally {
      rmSync(folder, { recursive: true, force: true })
    }
  })

  it('takes the live API at API_ADDRESS, a domain of its own, else at its workers.dev address', async () => {
    const call = async () => ({ subdomain: 'example' })
    expect(await liveApiAddress(call, 'curlytail-api', { API_ADDRESS: 'https://api.example.com/' })).toBe('https://api.example.com')
    expect(await liveApiAddress(call, 'curlytail-api', {})).toBe('https://curlytail-api.example.workers.dev')
  })

  it('names a branch’s own API in its sites when studio previews are on, and the live one when they’re off and for main', async () => {
    const call = async () => ({ subdomain: 'example' })
    const on = { DEPLOY_PREVIEWS: 'true', API_ADDRESS: 'https://api.example.com' }
    expect(await apiForSites(call, 'feat/Dark.Mode', on)).toBe('https://curlytail-api-feat-dark-mode.example.workers.dev')
    expect(await apiForSites(call, 'main', on)).toBe('https://api.example.com')
    expect(await apiForSites(call, 'feat/x', { API_ADDRESS: 'https://api.example.com' })).toBe('https://api.example.com')
    expect(await apiForSites(call, 'feat/x', {})).toBe('https://curlytail-api.example.workers.dev')
  })
})
