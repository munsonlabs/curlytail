// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { SERVER_ROUTES } from '@curlytail/sdk/api'
import { type Route, ServerError, basicAuth, createHandler } from '../src/index'
import { memoryStorage } from './memoryStorage'

/** An auth that lets in requests carrying the made-up header. */
const byHeader = (request) => request.headers.get('x-editor') === 'yes'

const asEditor = { 'x-editor': 'yes' }

function serverOver(storage = memoryStorage(), options = {}) {
  const handler = createHandler({ auth: byHeader, ...options })
  return (path: string, init: RequestInit = {}) => handler.fetch(new Request(`https://studio.example.com${path}`, init), { storage })
}

afterEach(() => vi.restoreAllMocks())

describe('the studio’s server, on any host', () => {
  it('runs on whatever Storage and auth it’s given', async () => {
    const storage = memoryStorage()
    const ask = serverOver(storage)

    expect((await ask('/api/health'))?.status).toBe(403)
    expect(await (await ask('/api/health', { headers: asEditor }))?.json()).toEqual({ ok: true, storage: true })
    expect((await ask('/api/published/sample.json', { headers: asEditor, method: 'PUT', body: '{"title":"Hello"}' }))?.status).toBe(201)
    expect(storage.files.get('published/sample.json')).toBe('{"title":"Hello"}')
    expect(await (await ask('/published/sample.json'))?.json()).toEqual({ title: 'Hello' })
  })

  it('answers nothing for a path that isn’t its own, for whatever serves the rest', async () => {
    const ask = serverOver()
    for (const path of ['/', '/index.html', '/apis', '/published']) expect(await ask(path, { headers: asEditor })).toBeUndefined()
  })

  it('answers a path of its own it has no route for with a 404', async () => {
    const ask = serverOver()
    expect((await ask('/api/nothing', { headers: asEditor }))?.status).toBe(404)
    expect((await ask('/api/health', { headers: asEditor, method: 'DELETE' }))?.status).toBe(404)
  })

  it('refuses a body over its limit with a 413 saying so, by its Content-Length or as it’s counted', async () => {
    const storage = memoryStorage()
    const ask = serverOver(storage, { bodyLimit: 1024 * 1024 })
    const put = (body: BodyInit) =>
      ask('/api/published/big.json', {
        headers: { ...asEditor, 'content-type': 'application/json' },
        method: 'PUT',
        body,
        duplex: 'half',
      } as RequestInit)
    const over = await put(JSON.stringify({ words: 'a'.repeat(1024 * 1024) }))
    expect(over?.status).toBe(413)
    expect(await over?.json()).toEqual({ error: 'This request’s body is over 1 MB, the most this studio takes.' })
    const streamed = new Blob([JSON.stringify({ words: 'a'.repeat(1024 * 1024) })]).stream()
    expect((await put(streamed))?.status).toBe(413)
    expect(storage.files.has('published/big.json')).toBe(false)
    expect((await put(JSON.stringify({ words: 'a'.repeat(1000) })))?.status).toBe(201)
  })

  it('takes a body of up to 10 MB unless told otherwise, and throws a sentence for a limit that isn’t one', async () => {
    const ask = serverOver()
    const tenMegabytes = JSON.stringify({ words: 'a'.repeat(10 * 1024 * 1024 - 12) })
    expect((await ask('/api/published/big.json', { headers: asEditor, method: 'PUT', body: tenMegabytes }))?.status).toBe(201)
    expect((await ask('/api/published/big.json', { headers: asEditor, method: 'PUT', body: `${tenMegabytes} ` }))?.status).toBe(413)
    expect(() => createHandler({ auth: byHeader, bodyLimit: 0 })).toThrow('[curlytail] createHandler’s bodyLimit is a number of bytes')
  })

  it('registers every route the sdk lists in SERVER_ROUTES, and none it doesn’t', () => {
    const listed = SERVER_ROUTES.flatMap((group) => group.routes.map(({ method, path }) => ({ method, path })))
    const byPath = (a: Route, b: Route) => `${a.path} ${a.method}`.localeCompare(`${b.path} ${b.method}`)
    expect(createHandler({ auth: byHeader }).routes().toSorted(byPath)).toEqual(listed.toSorted(byPath))
  })

  it('lists each route as it was registered', () => {
    expect(createHandler({ auth: byHeader }).routes().slice(0, 8)).toEqual([
      { method: 'GET', path: '/published/:library/images/:file' },
      { method: 'GET', path: '/published/:library/fonts.css' },
      { method: 'GET', path: '/published/:library/fonts/:file' },
      { method: 'PUT', path: '/api/libraries/:library/preview' },
      { method: 'GET', path: '/published/samples/:library/:name' },
      { method: 'GET', path: '/published/*' },
      { method: 'PUT', path: '/api/published/*' },
      { method: 'GET', path: '/api/health' },
    ])
  })
})

describe('what’s published', () => {
  it('publishes a library’s files: in folders, a widget’s named by its hash, and refuses one with more after its hash', async () => {
    const ask = serverOver()
    const put = (path) => ask(path, { headers: asEditor, method: 'PUT', body: '{"id":"card"}' })

    expect((await put('/api/published/sample/widgets/card.k3x9a.json'))?.status).toBe(201)
    expect(await (await ask('/published/sample/widgets/card.k3x9a.json'))?.json()).toEqual({ id: 'card' })
    expect((await put('/api/published/card.k3.x9.json'))?.status).toBe(400)
  })

  it('answers a channel’s index never cached, and a release’s files and one named by its hash cached for good, all readable from any address', async () => {
    const ask = serverOver()
    const put = (path) => ask(path, { headers: asEditor, method: 'PUT', body: '{}' })
    const names = [
      'index.json',
      'index.preview.json',
      'widgets/card.k3x9a.json',
      'notes.json',
      'versions/3/index.json',
      'versions/3/layouts.k3x9a.json',
    ]
    for (const name of names) await put(`/api/published/stories/${name}`)
    const headers = async (path) => {
      const answer = await ask(path, { headers: { origin: 'https://app.example.com' } })
      return [answer?.headers.get('Cache-Control'), answer?.headers.get('Access-Control-Allow-Origin')]
    }

    expect(await headers('/published/stories/index.json')).toEqual(['no-cache', '*'])
    expect(await headers('/published/stories/widgets/card.k3x9a.json')).toEqual(['public, max-age=31536000, immutable', '*'])
    expect(await headers('/published/stories/notes.json')).toEqual(['no-cache', '*'])
    expect(await headers('/published/stories/index.preview.json')).toEqual(['no-cache', '*'])
    expect(await headers('/published/stories/versions/3/index.json')).toEqual(['public, max-age=31536000, immutable', '*'])
    expect(await headers('/published/stories/versions/3/layouts.k3x9a.json')).toEqual(['public, max-age=31536000, immutable', '*'])
    expect((await ask('/published/missing.json'))?.headers.get('Access-Control-Allow-Origin')).toBe('*')
  })
})

describe('CORS on the API', () => {
  const origins = ['https://studio.example.com']

  it('gives a request from one of the studio’s origins CORS headers, and one from another site none', async () => {
    const ask = serverOver(memoryStorage(), { origins })
    const fromStudio = await ask('/api/health', { headers: { ...asEditor, origin: 'https://studio.example.com' } })
    const fromElsewhere = await ask('/api/health', { headers: { ...asEditor, origin: 'https://other.example.com' } })

    expect(fromStudio?.headers.get('Access-Control-Allow-Origin')).toBe('https://studio.example.com')
    expect(fromElsewhere?.headers.get('Access-Control-Allow-Origin')).toBeNull()
  })

  it('tells a browser asking first from the studio’s origin what it may send, and one from another site nothing', async () => {
    const ask = serverOver(memoryStorage(), { origins })
    const asked = (origin) => ask('/api/published/sample.json', { method: 'OPTIONS', headers: { origin, 'access-control-request-method': 'PUT' } })
    const fromStudio = await asked('https://studio.example.com')
    const fromElsewhere = await asked('https://other.example.com')

    expect(fromStudio?.status).toBe(204)
    expect(fromStudio?.headers.get('Access-Control-Allow-Methods')).toContain('PUT')
    expect(fromElsewhere?.headers.get('Access-Control-Allow-Origin')).toBeNull()
    expect(fromElsewhere?.headers.get('Access-Control-Allow-Methods')).toBeNull()
  })

  it('lets any app’s browser ask first whether it may read what’s published', async () => {
    const answer = await serverOver()('/published/sample.json', { method: 'OPTIONS', headers: { origin: 'https://app.example.com' } })
    expect(answer?.status).toBe(204)
    expect(answer?.headers.get('Access-Control-Allow-Origin')).toBe('*')
    expect(answer?.headers.get('Access-Control-Allow-Methods')).toBe('GET')
  })
})

describe('errors', () => {
  function failingWith(error: Error) {
    const storage = { ...memoryStorage(), read: async () => Promise.reject(error) }
    return serverOver(storage)('/published/sample.json')
  }

  it('answers a thrown ServerError with its status and its message', async () => {
    const answer = await failingWith(new ServerError('No library called stories.', 404))
    expect(answer?.status).toBe(404)
    expect(await answer?.json()).toEqual({ error: 'No library called stories.' })
  })

  it('logs any other error and answers 500 with a sentence, never its stack', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const answer = await failingWith(new Error('the disk caught fire'))
    const text = (await answer?.text()) ?? ''

    expect(answer?.status).toBe(500)
    expect(JSON.parse(text).error).toMatch(/^The server failed/)
    expect(text).not.toContain('the disk caught fire')
    expect(text).not.toContain('handler.spec')
    expect(log).toHaveBeenCalledWith('[curlytail-server]', expect.objectContaining({ message: 'the disk caught fire' }))
  })
})

describe('called itself', () => {
  it('answers every request, what isn’t the server’s with the host’s page, behind the same lock', async () => {
    const handle = createHandler({ auth: byHeader })
    const host = { storage: memoryStorage(), page: () => new Response('the studio’s page') }
    const ask = (path, headers = {}) => handle(new Request(`https://studio.example.com${path}`, { headers }), host)

    expect(await (await ask('/', asEditor)).text()).toBe('the studio’s page')
    expect((await ask('/')).status).toBe(403)
    expect((await ask('/api/health')).status).toBe(403)
  })
})

describe('the password lock', () => {
  // Made up for the test, never a real one.
  const password = crypto.randomUUID()
  const handle = createHandler({ auth: basicAuth((env) => env.STUDIO_PASSWORD) })
  const host = { storage: memoryStorage(), env: { STUDIO_PASSWORD: password }, page: () => new Response('the studio’s page') }
  const withPassword = (given: string) => ({ authorization: `Basic ${btoa(`anyone:${given}`)}` })
  const ask = (path: string, headers = {}) => handle(new Request(`https://studio.example.com${path}`, { headers }), host)

  it('answers a page asked for without the password 401, asking for it, so the browser shows its login box', async () => {
    for (const asked of [ask('/'), ask('/libraries/news'), ask('/', withPassword('wrong'))]) {
      const answer = await asked
      expect(answer.status).toBe(401)
      expect(answer.headers.get('www-authenticate')).toMatch(/^Basic realm="Curlytail studio"/)
      expect(await answer.text()).toBe('This studio is locked: send its password or token to come in.')
    }
    expect((await ask('/api/libraries')).status).toBe(401)
  })

  it('lets the studio load with it, whatever name is given, and never asks for what’s published', async () => {
    expect(await (await ask('/', withPassword(password))).text()).toBe('the studio’s page')
    expect((await ask('/api/libraries', withPassword(password))).status).toBe(200)
    const published = await ask('/published/news/index.json')
    expect(published.status).toBe(404)
    expect(published.headers.get('www-authenticate')).toBeNull()
  })

  it('lets nobody in while the password isn’t set', async () => {
    const unset = { ...host, env: {} }
    expect((await handle(new Request('https://studio.example.com/', { headers: withPassword('') }), unset)).status).toBe(401)
  })
})
