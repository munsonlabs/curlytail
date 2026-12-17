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
    for (const name of ['../secret.json', 'sample.txt', 'Upper.json', 'news/index.Player.json', 'news/notes.player.preview.json'])
      expect((await publish(name, '{}', env)).status).toBeGreaterThanOrEqual(400)
    expect(env.LIBRARIES.objects.size).toBe(0)
  })

  it('takes a webview’s channel index, its own file beside its library’s', async () => {
    const env = studio()
    for (const name of ['news/index.story-page.json', 'news/index.story-page.preview.json']) expect((await publish(name, '{}', env)).status).toBe(201)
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

// Cloudflare's cache at the edge (`caches.default`), in memory: a copy per address.
function edgeCache() {
  const kept = new Map<string, Response>()
  return {
    kept,
    match: async (request: Request) => kept.get(request.url)?.clone(),
    put: async (request: Request, response: Response) => void kept.set(request.url, response.clone()),
  }
}

describe('what’s published, through the edge', () => {
  function studioAtTheEdge() {
    const cache = edgeCache()
    const env = studio()
    const bucket = env.LIBRARIES
    const read = bucket.get
    const studioFunction = cloudflarePages({ edgeCache: () => cache })
    const waited: Promise<unknown>[] = []
    const get = async (path: string) => {
      const answer = await studioFunction({
        request: new Request(`https://curlytail.example.com${path}`),
        env,
        next: async () => new Response('the studio’s page'),
        waitUntil: (keeping) => void waited.push(keeping),
      })
      await Promise.all(waited)
      return answer
    }
    const failing = (down: boolean) => (bucket.get = down ? () => Promise.reject(new Error('R2 is down')) : read)
    return { cache, env, get, failing }
  }

  it('serves a hashed widget file from the edge the second time, without reading the bucket', async () => {
    const { env, get, failing } = studioAtTheEdge()
    await publish('news/versions/1/widgets/card.k3x9a.json', '{"id":"card"}', env)
    expect((await get('/published/news/versions/1/widgets/card.k3x9a.json')).headers.get('cache-control')).toContain('immutable')
    failing(true)
    const again = await get('/published/news/versions/1/widgets/card.k3x9a.json')
    expect([again.status, await again.json()]).toEqual([200, { id: 'card' }])
    expect(again.headers.get('x-served-from')).toBeNull()
  })

  it('reads an index fresh each time while the bucket answers, and serves the last good one when it errors', async () => {
    const { env, get, failing } = studioAtTheEdge()
    await publish('news/index.json', '{"release":1}', env)
    expect(await (await get('/published/news/index.json')).json()).toEqual({ release: 1 })
    await publish('news/index.json', '{"release":2}', env)
    const fresh = await get('/published/news/index.json')
    expect([await fresh.json(), fresh.headers.get('cache-control')]).toEqual([{ release: 2 }, 'no-cache'])
    failing(true)
    const kept = await get('/published/news/index.json')
    expect([kept.status, await kept.json(), kept.headers.get('cache-control')]).toEqual([200, { release: 2 }, 'no-cache'])
    expect(kept.headers.get('x-served-from')).toMatch(/^kept/)
  })

  it('never keeps a 404 as a good answer, nor anything of the API', async () => {
    const { cache, get } = studioAtTheEdge()
    expect((await get('/published/news/index.json')).status).toBe(404)
    await get('/api/health')
    expect(cache.kept.size).toBe(0)
  })
})
