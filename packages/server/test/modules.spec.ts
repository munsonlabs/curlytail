// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { type ModuleStore, ServerError, type ServerModule, createHandler, memoryStorage } from '../src/index'

// The made-up modules' services, added to the map as a module outside Curlytail would add its own.
declare module '@curlytail/sdk/server' {
  interface ServerServices {
    notes: { count(): number }
    counter: { count(context: { store: ModuleStore }): Promise<number> }
  }
}

const byHeader = (request: Request) => request.headers.get('x-editor') === 'yes'
const asEditor = { 'x-editor': 'yes', 'content-type': 'application/json' }

const notes: ServerModule = {
  name: 'notes',
  provides: { notes: { count: () => 1 } },
  routes(router, { service }) {
    router.put('/:library', async (request, { store, params }) => {
      await store.library(params.library).writeJson('notes.json', await request.json())
      return Response.json({ kept: true })
    })
    router.get('/:library', async (_request, { store, params }) =>
      Response.json({ notes: await store.library(params.library).readJson('notes.json', []) }),
    )
    router.get('/:library/pinned', async (_request, { store, params }) =>
      Response.json({ pinned: await store.library(params.library).readJson('pinned.json', 'none of mine'), builds: service('builds') ?? 'none' }),
    )
  },
  published(router) {
    router.get('/:library/notes.txt', async () => new Response('open to all'))
    router.get('/:library/latest.txt', async () => Response.redirect('https://studio.example.com/published/news/notes.txt', 302))
  },
  settingsProblem: (part) => (typeof (part as { colour?: unknown } | undefined)?.colour === 'string' ? undefined : 'Notes want a colour.'),
  summary: async (store, library) => ({ count: (await store.library(library).readJson<unknown[]>('notes.json', [])).length }),
}

const pins: ServerModule = {
  name: 'pins',
  routes(router, { service }) {
    router.put('/:library', async (request, { store, params }) => {
      await store.library(params.library).writeJson('pinned.json', await request.json())
      return Response.json({ notes: service('notes')?.count() })
    })
  },
}

function serverWith(modules: ServerModule[], auth = byHeader) {
  const storage = memoryStorage()
  const handler = createHandler({ auth, modules })
  const send = async (method: string, path: string, body?: unknown, headers: Record<string, string> = asEditor) =>
    (await handler.fetch(
      new Request(`https://studio.example.com${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }),
      { storage },
    ))!
  return { storage, handler, send }
}

describe('a module on the server', () => {
  it('answers at /api/<its name>/, behind the studio’s sign-in, keeping what it writes in its own folder of the library', async () => {
    const { storage, send } = serverWith([notes])
    await send('POST', '/api/libraries', { id: 'news' })
    expect((await send('PUT', '/api/notes/news', ['call the editor'])).status).toBe(200)
    expect(await (await send('GET', '/api/notes/news')).json()).toEqual({ notes: ['call the editor'] })
    expect([...storage.files.keys()]).toContain('libraries/news/modules/notes/notes.json')
    expect((await send('GET', '/api/notes/news', undefined, {})).status).toBe(403)
  })

  it('reads only its own folders, never another module’s', async () => {
    const { send } = serverWith([notes, pins])
    await send('POST', '/api/libraries', { id: 'news' })
    await send('PUT', '/api/pins/news', ['front page'])
    expect(await (await send('GET', '/api/notes/news/pinned')).json()).toMatchObject({ pinned: 'none of mine' })
  })

  it('reaches another module through its service, or finds nothing when none provides it', async () => {
    const { send } = serverWith([pins, notes])
    expect(await (await send('PUT', '/api/pins/news', [])).json()).toEqual({ notes: 1 })
    expect(await (await send('GET', '/api/notes/news/pinned')).json()).toMatchObject({ builds: 'none' })
    expect(await (await serverWith([pins]).send('PUT', '/api/pins/news', [])).json()).toEqual({})
  })

  it('gives a service its own module’s store for the request it’s asked in, never the caller’s', async () => {
    const counter: ServerModule = {
      name: 'counter',
      provides: (own) => ({ counter: { count: async (context: { store: ModuleStore }) => own(context).studio.readJson('count.json', 0) } }),
      routes(router) {
        router.put('/', async (request, { store }) => {
          await store.studio.writeJson('count.json', await request.json())
          return Response.json({ kept: true })
        })
      },
    }
    const reader: ServerModule = {
      name: 'reader',
      routes(router, { service }) {
        router.get('/', async (_request, context) => Response.json({ count: await service('counter')?.count(context) }))
      },
    }
    const { storage, send } = serverWith([reader, counter])
    await send('PUT', '/api/counter/', 3)
    expect(await (await send('GET', '/api/reader/')).json()).toEqual({ count: 3 })
    expect([...storage.files.keys()]).toEqual(['modules/counter/count.json'])
  })

  it('publishes open, beside what the server publishes', async () => {
    const answer = await serverWith([notes], () => false).send('GET', '/published/news/notes.txt', undefined, {})
    expect([answer.status, await answer.text()]).toEqual([200, 'open to all'])
  })

  it('answers a route’s own Response whose headers can’t be changed, as a redirect’s, with CORS all the same', async () => {
    const answer = await serverWith([notes], () => false).send('GET', '/published/news/latest.txt', undefined, {})
    expect([answer.status, answer.headers.get('location'), answer.headers.get('access-control-allow-origin')]).toEqual([
      302,
      'https://studio.example.com/published/news/notes.txt',
      '*',
    ])
  })

  it('checks its own part of the studio’s settings, and the server refuses a part no module has', async () => {
    const { send } = serverWith([notes])
    expect(await (await send('PUT', '/api/settings', { settings: { notes: { colour: 3 } } })).json()).toEqual({ error: 'Notes want a colour.' })
    expect((await send('PUT', '/api/settings', { settings: { notes: { colour: 'red' }, addresses: {} } })).status).toBe(200)
    expect((await send('PUT', '/api/settings', { settings: { pins: {} } })).status).toBe(400)
  })

  it('says what it has of each library under its name, in the libraries’ summary', async () => {
    const { send } = serverWith([notes, pins])
    await send('POST', '/api/libraries', { id: 'news', name: 'News' })
    await send('PUT', '/api/notes/news', ['one', 'two'])
    const { libraries } = await (await send('GET', '/api/libraries/summary')).json()
    expect(libraries).toEqual([expect.objectContaining({ id: 'news', modules: { notes: { count: 2 } } })])
  })

  it('answers only where it’s mounted: a module that isn’t there is a 404 from the server, never the studio’s page', async () => {
    const { handler, send } = serverWith([notes])
    expect(handler.routes()).toContainEqual({ method: 'GET', path: '/api/notes/:library', role: 'viewer' })
    const missing = await send('GET', '/api/pins/news')
    expect([missing.status, await missing.json()]).toEqual([404, { error: 'No GET /api/pins/news here.' }])
  })

  it('goes with its library to the trash', async () => {
    const { storage, send } = serverWith([notes])
    await send('POST', '/api/libraries', { id: 'news' })
    await send('PUT', '/api/notes/news', ['one'])
    await send('DELETE', '/api/libraries/news')
    expect([...storage.files.keys()].filter((key) => key.startsWith('libraries/news'))).toEqual([])
    expect([...storage.files.keys()]).toContain('trash/news/libraries/news/modules/notes/notes.json')
  })

  it('throws a sentence for a module it can’t mount', () => {
    expect(() => createHandler({ auth: byHeader, modules: [{ name: 'Notes' }] })).toThrow('[curlytail]')
    expect(() => createHandler({ auth: byHeader, modules: [{ name: 'libraries' }] })).toThrow('[curlytail] The server answers /api/libraries/ itself')
    expect(() => createHandler({ auth: byHeader, modules: [notes, { name: 'notes' }] })).toThrow('[curlytail] Two server modules are named “notes”.')
  })

  it('answers a module’s ServerError with its status', async () => {
    const strict: ServerModule = {
      name: 'strict',
      routes: (router) => router.get('/', async () => Promise.reject(new ServerError('Not today.', 409))),
    }
    const answer = await serverWith([strict]).send('GET', '/api/strict/')
    expect([answer.status, await answer.json()]).toEqual([409, { error: 'Not today.' }])
  })
})
