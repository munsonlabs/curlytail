// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it, vi } from 'vite-plus/test'
import { cloudflarePages } from '../src/cloudflare/index'
import { AUDIENCE, TEAM, fakeAccess } from './accessTokens'
import { fakeR2Bucket } from './fakeR2Bucket'

const studio = (overrides = {}) => ({ ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUDIENCE, LIBRARIES: fakeR2Bucket(), ...overrides })

/**
 * What the studio's Function answers for `path`, with whatever `init` says (method, headers, body), Access's token if
 * given, and at `host`. What Pages would serve as a static file, the page, is `next`'s.
 */
interface Ask extends RequestInit {
  accessToken?: string
  host?: string
}

function ask(path: string, env, { accessToken, host = 'curlytail.example.com', ...init }: Ask = {}) {
  const headers = { ...(accessToken && { 'cf-access-jwt-assertion': accessToken }), ...(init.headers as Record<string, string>) }
  const request = new Request(`https://${host}${path}`, { ...init, headers })
  return cloudflarePages()({ request, env, next: async () => new Response('the studio’s page') })
}

let access
let signedIn
beforeAll(async () => {
  access = await fakeAccess()
  signedIn = { accessToken: await access.token() }
})
afterAll(() => vi.unstubAllGlobals())

const publish = (name, body, env) => ask(`/api/published/${name}`, env, { ...signedIn, method: 'PUT', body })

describe('the studio’s Function on Pages', () => {
  it('lets nothing in that didn’t come through Access, the page or the API', async () => {
    for (const path of ['/', '/api/health']) expect((await ask(path, studio())).status).toBe(403)
  })

  it('lets in what came through Access, and says whether its storage answers', async () => {
    expect(await (await ask('/api/health', studio(), signedIn)).json()).toEqual({ ok: true, storage: true })
    expect(await (await ask('/api/health', studio({ LIBRARIES: undefined }), signedIn)).json()).toEqual({ ok: true, storage: false })
    expect(await (await ask('/', studio(), signedIn)).text()).toBe('the studio’s page')
  })

  it('refuses a token Access didn’t sign, or signed for another studio, or that’s out of date', async () => {
    const refused = [
      await access.token({}, access.otherKeys),
      await access.token({ aud: ['another-studio'] }),
      await access.token({ iss: 'https://another-team.cloudflareaccess.com' }),
      await access.token({ exp: Math.floor(Date.now() / 1000) - 600 }),
      'not a token',
    ]
    for (const accessToken of refused) expect((await ask('/api/health', studio(), { accessToken })).status).toBe(403)
  })

  it('lets nobody in until the deploy has set what to check Access’s token against', async () => {
    for (const env of [studio({ ACCESS_TEAM_DOMAIN: undefined }), studio({ ACCESS_AUD: '' })])
      expect((await ask('/api/health', env, signedIn)).status).toBe(403)
  })

  it('lets in a request addressed to this machine, as `wrangler pages dev` serves it, and no other host without Access', async () => {
    for (const host of ['localhost:8788', '127.0.0.1:8788']) expect((await ask('/api/libraries', studio(), { host })).status).toBe(200)
    expect((await ask('/api/libraries', studio(), { host: 'localhost.example.com' })).status).toBe(403)
  })

  it('makes its routes and mounts its modules once, not for every request', async () => {
    let mounted = 0
    const notes = { name: 'notes', routes: (router) => (mounted++, router.get('/', async () => Response.json({ notes: [] }))) }
    const studioFunction = cloudflarePages({ modules: [notes] })
    const env = studio()
    for (let asked = 0; asked < 3; asked++) {
      const request = new Request('https://localhost/api/notes/', { headers: {} })
      expect((await studioFunction({ request, env, next: async () => new Response('') })).status).toBe(200)
    }
    expect(mounted).toBe(1)
  })

  it('answers an API path it doesn’t have with a 404, once signed in', async () => {
    expect((await ask('/api/nothing', studio(), signedIn)).status).toBe(404)
  })
})

describe('publishing', () => {
  it('stores what’s published through Access, and any app reads it back without a login', async () => {
    const env = studio()
    expect((await publish('sample.json', '{"title":"Hello"}', env)).status).toBe(201)
    const read = await ask('/published/sample.json', env)
    expect(await read.json()).toEqual({ title: 'Hello' })
    expect(read.headers.get('access-control-allow-origin')).toBe('*')
  })

  it('keeps each preview in a folder of its own, named for the address it answers at', async () => {
    const env = studio({ STUDIO_PREVIEW: 'true' })
    const atPreview = { ...signedIn, host: 'feat-x.curlytail.pages.dev', method: 'PUT', body: '{}' }
    expect((await ask('/api/published/sample.json', env, atPreview)).status).toBe(201)
    expect([...env.LIBRARIES.objects.keys()]).toEqual(['studios/feat-x/published/sample.json'])
    expect((await ask('/published/sample.json', env, { host: 'other.curlytail.pages.dev' })).status).toBe(404)
  })

  it('keeps a studio to its own folder of a shared bucket (STUDIO_FOLDER)', async () => {
    const env = studio({ STUDIO_FOLDER: 'newsroom' })
    expect((await publish('sample.json', '{}', env)).status).toBe(201)
    expect([...env.LIBRARIES.objects.keys()]).toEqual(['studios/newsroom/published/sample.json'])
  })

  it('won’t publish what didn’t come through Access', async () => {
    const env = studio()
    expect((await ask('/api/published/sample.json', env, { method: 'PUT', body: '{}' })).status).toBe(403)
    expect(env.LIBRARIES.objects.size).toBe(0)
  })

  it('refuses what isn’t JSON, and a name that isn’t a published file’s, storing neither', async () => {
    const env = studio()
    expect((await publish('sample.json', 'not json', env)).status).toBe(400)
    for (const name of ['../secret.json', 'sample.txt', 'Upper.json']) expect((await publish(name, '{}', env)).status).toBeGreaterThanOrEqual(400)
    expect(env.LIBRARIES.objects.size).toBe(0)
  })

  it('answers a 404 an app can read, for what isn’t published', async () => {
    const answer = await ask('/published/nothing.json', studio())
    expect(answer.status).toBe(404)
    expect(answer.headers.get('access-control-allow-origin')).toBe('*')
  })

  it('lets an app’s browser ask first whether it may read', async () => {
    const answer = await ask('/published/sample.json', studio(), { method: 'OPTIONS' })
    expect(answer.status).toBe(204)
    expect(answer.headers.get('access-control-allow-methods')).toBe('GET')
  })
})
