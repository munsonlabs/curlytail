// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory } from 'vue-router'
import { bearerToken, createHandler } from '@curlytail/server'
import { PATHS } from '@curlytail/sdk/api'
import { defineModule, madeOnce, useHost } from '@curlytail/editor/host'
import { createHost, createStudioApp } from '@curlytail/studio'

const STUDIO = 'https://studio.example.com'
const TOKEN = 'made-up-token-for-the-tests'
const signedIn = { authorization: `Bearer ${TOKEN}` }

// The notes module, when your tree has one: the solution's is the chapter's example.
const notesParts = import.meta.glob('@target/packages/modules/notes/src/{server,studio}.{js,ts}', { eager: true, import: 'default' })
const notesPart = (part) => Object.entries(notesParts).find(([path]) => path.includes(`/src/${part}.`))?.[1]

afterEach(() => vi.unstubAllGlobals())

function memoryStorage() {
  const files = new Map()
  const under = (folder) => (folder === '' ? '' : `${folder}/`)
  return {
    files,
    read: async (key) => files.get(key),
    readBytes: async (key) => files.get(key),
    write: async (key, text) => void files.set(key, text),
    writeBytes: async (key, bytes) => void files.set(key, bytes),
    list: async (folder) => [...files.keys()].filter((key) => key.startsWith(under(folder))).sort(),
    async remove(key) {
      for (const each of files.keys()) if (each === key || each.startsWith(`${key}/`)) files.delete(each)
    },
  }
}

/** The pins module's server part, made up for these tests: a library's pinned widgets at `/api/pins/<library>`. */
const pinsServer = {
  name: 'pins',
  routes(router, context) {
    router.get('/:library', async (_request, { params, store }) => Response.json({ pins: await store.library(params.library).readJson('pins.json', []) }))
    router.put('/:library', async (request, { params, store }) => {
      const { pins } = await request.json()
      await store.library(params.library).writeJson('pins.json', pins)
      await store.studio.writeJson('last.json', { library: params.library })
      return Response.json({ pins })
    })
    router.get('/:library/badge', async (_request, { params }) => Response.json({ badge: context.service('badges')?.badgeFor(params.library) ?? null }))
  },
  published(router) {
    router.get('/:library/pins.json', async (_request, { params, store }) => Response.json(await store.library(params.library).readJson('pins.json', [])))
  },
}

const badgesServer = { name: 'badges', provides: { badges: { badgeFor: (library) => `${library} ★` } } }

/** A studio's server with `modules`, locked with the made-up token: `ask(path, init)`, JSON and signed in unless `headers` says otherwise. */
function aStudio(modules = [pinsServer]) {
  const storage = memoryStorage()
  const handler = createHandler({ auth: bearerToken(TOKEN), modules })
  const ask = (path, { headers = signedIn, body, ...init } = {}) =>
    handler.fetch(
      new Request(`${STUDIO}${path}`, { ...init, headers: { 'content-type': 'application/json', ...headers }, ...(body !== undefined && { body: JSON.stringify(body) }) }),
      { storage },
    )
  return { handler, storage, ask }
}

/** Every request a studio's page sends, answered by `studio`'s handler, as the browser would ask it. */
function talkingTo(studio) {
  vi.stubGlobal('fetch', async (url, init = {}) =>
    studio.handler.fetch(new Request(url, { ...init, headers: { ...init.headers, ...signedIn } }), { storage: studio.storage }),
  )
}

const page = (name) => () => Promise.resolve({ name, render: () => null })

describe("milestone 16: a module's server part", () => {
  it('answers its routes under /api/<name>/, behind the studio’s lock', async () => {
    const { ask } = aStudio()
    expect((await ask('/api/pins/news', { method: 'PUT', body: { pins: ['card'] } })).status).toBe(200)
    expect(await (await ask('/api/pins/news')).json()).toEqual({ pins: ['card'] })
    expect((await ask('/api/pins/news', { headers: {} })).status).toBe(401)
  })

  it('keeps what it writes to its own folders: a library’s under libraries/<id>/modules/<name>/, the studio’s under modules/<name>/', async () => {
    const { ask, storage } = aStudio()
    await ask('/api/pins/news', { method: 'PUT', body: { pins: ['card'] } })
    expect([...storage.files.keys()].sort()).toEqual(['libraries/news/modules/pins/pins.json', 'modules/pins/last.json'])
  })

  it('publishes under /published/, open to any app, without the server’s own /published/* answering first', async () => {
    const { ask } = aStudio()
    await ask('/api/pins/news', { method: 'PUT', body: { pins: ['card'] } })
    const published = await ask('/published/news/pins.json', { headers: {} })
    expect(published.status).toBe(200)
    expect(await published.json()).toEqual(['card'])
  })

  it('reaches another module’s service by its name, and nothing for one no module provides', async () => {
    expect(await (await aStudio([pinsServer, badgesServer]).ask('/api/pins/news/badge')).json()).toEqual({ badge: 'news ★' })
    expect(await (await aStudio([pinsServer]).ask('/api/pins/news/badge')).json()).toEqual({ badge: null })
  })

  it('lists its routes among the handler’s, beside the server’s own', () => {
    expect(aStudio().handler.routes()).toEqual(
      expect.arrayContaining([
        { method: 'GET', path: '/api/pins/:library' },
        { method: 'PUT', path: '/api/pins/:library' },
        { method: 'GET', path: '/published/:library/pins.json' },
        { method: 'GET', path: PATHS.libraries },
      ]),
    )
  })

  it('refuses a name that isn’t one, one the server answers itself, and one given twice, each in a sentence', () => {
    const made = (modules) => () => createHandler({ auth: () => true, modules })
    expect(made([{ name: 'Pins!' }])).toThrow(/^\[curlytail\] .*"Pins!"/)
    expect(made([{ name: 'libraries' }])).toThrow(/^\[curlytail\] .*\/api\/libraries\//)
    expect(made([pinsServer, { name: 'pins' }])).toThrow(/^\[curlytail\] .*pins/)
  })
})

describe("milestone 16: a module's studio part", () => {
  it('is defined as given, and a module with no name, or a key the studio doesn’t read, is refused in a sentence', () => {
    const pins = defineModule({ name: 'pins', setup() {} })
    expect(pins.name).toBe('pins')
    expect(() => defineModule({ pages: [] })).toThrow(/^\[curlytail\] /)
    expect(() => defineModule({ name: 'pins', pgaes: [] })).toThrow(/^\[curlytail\] .*pgaes/)
  })

  it('makes something once for each key, and hands back the same one after', () => {
    const once = madeOnce()
    const make = vi.fn(() => ({}))
    expect(once('news', make)).toBe(once('news', make))
    expect(once('sport', make)).not.toBe(once('news', make))
    expect(make).toHaveBeenCalledTimes(2)
  })

  it('gives the host every module’s services by name, before any module’s setup runs, and nothing for a name none provides', () => {
    const seen = []
    const counter = defineModule({ name: 'counter', setup: (host) => seen.push(host.service('pins')?.count()) })
    const pins = defineModule({ name: 'pins', provides: (host) => ({ pins: { count: () => host.modules.length } }) })
    const host = createHost({ server: STUDIO, modules: [counter, pins] })
    expect(seen).toEqual([2])
    expect(host.service('pins').count()).toBe(2)
    expect(host.service('nothing')).toBeUndefined()
    expect(host.servicesWith('count')).toEqual([host.service('pins')])
  })

  it('has each module’s part at a place, made once, and none at a place no module fills', () => {
    const one = defineModule({ name: 'one', parts: { 'library-card': page('OneCard') } })
    const two = defineModule({ name: 'two', parts: { 'library-card': page('TwoCard'), 'library-overview': page('TwoOverview') } })
    const host = createHost({ server: STUDIO, modules: [one, two] })
    expect(host.partsAt('library-card')).toHaveLength(2)
    expect(host.partsAt('library-card')).toBe(host.partsAt('library-card'))
    expect(host.partsAt('library-overview')).toHaveLength(1)
    expect(host.partsAt('nowhere')).toEqual([])
  })

  it('is the studio’s app with each module’s pages among its own, and the host given to every page', () => {
    const pins = defineModule({
      name: 'pins',
      pages: [{ path: 'libraries/:library/pins', name: 'pins', component: page('PinsPage') }],
      provides: () => ({ pins: { count: () => 1 } }),
    })
    const studio = createStudioApp({ server: STUDIO, modules: [pins], history: createMemoryHistory() })
    const router = studio.config.globalProperties.$router
    expect(router.resolve('/libraries/news/pins').name).toBe('pins')
    expect(router.resolve('/').name).toBe('home')
    expect(router.resolve({ name: 'edit', params: { library: 'news' } }).path).toMatch(/^\/edit\/news/)
    expect(studio.runWithContext(() => useHost()).service('pins').count()).toBe(1)
  })

  it('refuses a module’s page named as one of the studio’s own, in a sentence', () => {
    const home = defineModule({ name: 'pins', pages: [{ path: 'pins', name: 'home', component: page('PinsPage') }] })
    expect(() => createStudioApp({ server: STUDIO, modules: [home], history: createMemoryHistory() })).toThrow(/^\[curlytail\] .*"home"/)
  })

  it('asks its own server part through the studio’s client: the two halves of one module', async () => {
    const pins = defineModule({
      name: 'pins',
      provides: (host) => ({
        pins: {
          of: async (library) => (await host.client.requests.api('GET', `/api/pins/${library}`)).pins,
          save: (library, list) => host.client.requests.api('PUT', `/api/pins/${library}`, { pins: list }),
        },
      }),
    })
    const studio = aStudio()
    talkingTo(studio)
    const pinned = createHost({ server: STUDIO, modules: [pins] }).service('pins')
    await pinned.save('news', ['card', 'briefing'])
    expect(await pinned.of('news')).toEqual(['card', 'briefing'])
    expect(studio.storage.files.has('libraries/news/modules/pins/pins.json')).toBe(true)
  })
})

describe.skipIf(!notesPart('server'))('milestone 16: the notes module, when your tree has one', () => {
  it('keeps a library’s notes in its own folder of the library, and refuses a library that isn’t there', async () => {
    const studio = aStudio([notesPart('server')])
    expect((await studio.ask(PATHS.libraries, { method: 'POST', body: { id: 'news', name: 'News' } })).status).toBe(201)
    talkingTo(studio)
    const notes = createHost({ server: STUDIO, modules: [notesPart('studio')] }).service('notes')
    await notes.save('news', 'Lead with the briefing.\nThen sport.')
    expect(await notes.of('news')).toBe('Lead with the briefing.\nThen sport.')
    expect(studio.storage.files.has('libraries/news/modules/notes/notes.json')).toBe(true)
    await expect(notes.of('sport')).rejects.toMatchObject({ status: 404 })
  })

  it('has a Notes tab for each library and its first line on the overview', () => {
    const notes = notesPart('studio')
    expect(notes.pages.map((each) => [each.name, each.tab?.label])).toEqual([['notes', 'Notes']])
    expect(Object.keys(notes.parts)).toEqual(['library-overview'])
  })
})
