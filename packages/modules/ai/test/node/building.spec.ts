// @vitest-environment node
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import { type SentHeaders, createClient } from '@curlytail/sdk/client'
import { type Storage, createHandler } from '@curlytail/server'
import { type BuildJob, type BuildRequest, type BuildStudio, type Builder, buildRoutes, createAiApp, createBuilder } from '@curlytail/ai/node'
import { kit, ofType } from '../fixtures'
import { localSite, readerOfLocalSites, standIn } from './fakes'

const STUDIO = 'https://studio.example.com'
const APP = 'https://app.example.com/curlytail'
const seat: Definition = {
  version: 2,
  id: 'seat',
  name: 'Seat',
  match: ofType('seat'),
  root: { id: 'card', type: 'Card', children: [{ id: 'name', type: 'Text', bind: { text: 'seat.name' } }] },
}
const front = {
  version: 1,
  id: 'front',
  kind: 'layout',
  name: 'Front',
  columns: 12,
  sections: [{ repeat: true, slots: [{ id: 'all', span: {}, widget: 'seat' }] }],
}
const seats = [{ id: 'a', type: 'seat', name: 'Hartlepool' }]

// A studio kept in memory, with a library sport naming `app` when it's given: its libraries' drafts, layouts, looks, samples and apps, what was published and made live,
// and the headers each was read with.
function memoryStudio({ app }: { app?: string } = {}) {
  const kept = {
    libraries: [] as string[],
    drafts: {},
    layouts: {},
    theme: {},
    samples: {},
    apps: {},
    releases: [],
    live: [],
    headers: [],
  } as Record<string, any>
  if (app) Object.assign(kept, { libraries: ['sport'], apps: { sport: app } })
  const studioFor = ({ headers }: { headers: SentHeaders }): BuildStudio => {
    kept.headers.push(headers)
    return {
      libraries: async () => kept.libraries.map((id: string) => ({ id })),
      createLibrary: async (id) => kept.libraries.push(id),
      drafts: async (library) => kept.drafts[library] ?? [],
      saveDrafts: async (library, widgets) => (kept.drafts[library] = widgets),
      layouts: async (library) => kept.layouts[library] ?? null,
      saveLayouts: async (library, layouts) => (kept.layouts[library] = layouts),
      theme: async (library) => kept.theme[library] ?? {},
      saveTheme: async (library, vars) => (kept.theme[library] = vars),
      samples: async (library) => kept.samples[library] ?? {},
      saveSamples: async (library, samples) => (kept.samples[library] = samples),
      appAddress: async (library) => kept.apps[library],
      setAppAddress: async (library, address) => (kept.apps[library] = address),
      extensionBlocks: async () => ({}),
      publish: async (library) => (kept.releases.push(library), { number: kept.releases.length }),
      makeLive: async (_library, release) => kept.live.push(release),
    }
  }
  return { kept, studioFor }
}

// A studio's own server, roles on: whoever's token names them, as an OIDC provider's would, at the role it says.
function studioWithRoles() {
  const files = new Map<string, string>()
  const storage: Storage = {
    read: async (key) => files.get(key),
    readBytes: async () => undefined,
    write: async (key, text) => void files.set(key, text),
    writeBytes: async () => {},
    list: async (folder) => [...files.keys()].filter((key) => key.startsWith(`${folder}/`)),
    remove: async (key) => void files.delete(key),
  }
  const people: Record<string, { email: string; role: 'viewer' | 'publisher' }> = {
    'Bearer ada': { email: 'ada@example.com', role: 'publisher' },
    'Bearer kit': { email: 'kit@example.com', role: 'viewer' },
  }
  const handler = createHandler({ auth: (request) => people[request.headers.get('authorization') ?? ''] ?? false })
  vi.stubGlobal('fetch', async (url: string | URL, init?: RequestInit) => (await handler.fetch(new Request(url, init), { storage }))!)
  const studioFor = ({ headers }: { headers: SentHeaders }): BuildStudio => {
    const client = createClient({ base: STUDIO, headers })
    return {
      ...client,
      appAddress: async () => APP,
      setAppAddress: async () => {},
      extensionBlocks: async () => ({}),
      publish: async () => ({ problem: 'Not here.' }),
      makeLive: async () => {},
    } as BuildStudio
  }
  return { studioFor, as: (login: string) => createClient({ base: STUDIO, headers: { Authorization: login } }) }
}

const loadsTheKit = async () => ({ app: { kit, version: 'b1', samples: seats, sampleKey: (sample: unknown) => (sample as { id: string }).id } })

const answering = (answers: { widgets?: () => unknown; layout?: () => unknown }) =>
  standIn((asked) => (asked.system.startsWith('You lay out') ? answers.layout?.() : answers.widgets?.()))

// A job, once it's done or failed.
const finished = (builder: Builder, job: string): Promise<BuildJob> =>
  vi.waitFor(() => {
    const found = builder.status({ job })
    if (found.problem !== undefined || found.job.status === 'running') throw new Error('[test] the build is still running')
    return found.job
  })

async function built(builder: Builder, request: BuildRequest): Promise<BuildJob> {
  const started = builder.start(request)
  if (started.problem !== undefined) throw new Error(`[test] refused: ${started.problem}`)
  return finished(builder, started.job.job)
}

afterEach(() => vi.unstubAllGlobals())

describe('building a library with no studio page open', () => {
  it('answers at once with a job, then saves widgets the kit passes to the library’s drafts, each step in its phase', async () => {
    const { kept, studioFor } = memoryStudio()
    const { ask } = answering({ widgets: () => ({ widgets: [seat], note: 'A seat card' }) })
    const builder = createBuilder({ studio: STUDIO, load: loadsTheKit, studioFor, tools: { ask } })
    const started = builder.start({ prompt: 'A card for each seat', library: { id: 'sport', name: 'Sport' }, app: APP })
    if (started.problem !== undefined) throw new Error(started.problem)
    expect(started.job).toMatchObject({ status: 'running', library: 'sport', steps: [] })
    const done = await finished(builder, started.job.job)
    expect(done).toMatchObject({ status: 'done', build: 'b1', widgets: ['seat'], note: 'A seat card' })
    expect(kept).toMatchObject({ libraries: ['sport'], drafts: { sport: [seat] }, layouts: { sport: [] }, apps: { sport: APP } })
    expect(done.steps.map(({ text, phase }) => [phase, text])).toEqual([
      ['site', `Loading the app installed at ${APP}`],
      ['site', "Using the kit's samples"],
      ['widgets', 'Asking for new widgets'],
      ['widgets', 'Saved 1 widget to sport'],
    ])
    expect(done.steps.at(-1)).toMatchObject({ widgets: ['seat'] })
  })

  it('publishes what it built to Preview when asked, and makes it live too when asked that', async () => {
    const { kept, studioFor } = memoryStudio({ app: APP })
    const { ask } = answering({ widgets: () => ({ widgets: [seat] }) })
    const builder = createBuilder({ studio: STUDIO, load: loadsTheKit, studioFor, tools: { ask } })
    const published = await built(builder, { prompt: 'Seats', library: 'sport', publish: true })
    expect(published).toMatchObject({ status: 'done', release: 1 })
    expect(published.steps.at(-1)).toMatchObject({ phase: 'publish', text: 'Published release 1, on Preview' })
    kept.drafts.sport = []
    const live = await built(builder, { prompt: 'Seats', library: 'sport', live: true })
    expect([live.release, kept.live, live.steps.at(-1)?.phase]).toEqual([2, [2], 'live'])
  })

  it('asks again with what was wrong, and fails saying why after three answers that don’t fit', async () => {
    const { studioFor } = memoryStudio({ app: APP })
    const { ask, asked } = answering({ widgets: () => ({ widgets: [{ ...seat, root: { id: 'card', type: 'Nope' } }] }) })
    const builder = createBuilder({ studio: STUDIO, load: loadsTheKit, studioFor, tools: { ask } })
    const failed = await built(builder, { prompt: 'Seats', library: 'sport' })
    expect(asked).toHaveLength(3)
    expect(failed).toMatchObject({ status: 'failed' })
    expect(failed.error).toMatch(/^Gave up on the widgets after 3 tries: .*Nope/)
  })

  it('asks with the app’s own examples for the rules, as the studio’s page does', async () => {
    const { studioFor } = memoryStudio({ app: APP })
    const { ask, asked } = answering({ widgets: () => ({ widgets: [seat] }) })
    const guided = async () => ({ app: { ...(await loadsTheKit()).app, ai: { guide: { bindPath: 'seat.title' } } } })
    await built(createBuilder({ studio: STUDIO, load: guided, studioFor, tools: { ask } }), { prompt: 'Seats', library: 'sport' })
    expect(asked[0]!.system).toContain('("seat.title")')
  })

  it('saves as the login the request brings, else as this machine, and never keeps the login with the job', async () => {
    const { kept, studioFor } = memoryStudio({ app: APP })
    const { ask } = answering({ widgets: () => ({ widgets: [seat] }) })
    const builder = createBuilder({ studio: STUDIO, load: loadsTheKit, studioFor, headers: { Authorization: 'Bearer this-machine' }, tools: { ask } })
    const asked = await built(builder, { prompt: 'Seats', library: 'sport', login: 'Basic c2VjcmV0' })
    expect(kept.headers.every((headers: object) => JSON.stringify(headers) === '{"Authorization":"Basic c2VjcmV0"}')).toBe(true)
    expect(JSON.stringify(asked)).not.toContain('c2VjcmV0')
    kept.headers.length = 0
    kept.drafts.sport = []
    await built(builder, { prompt: 'Seats', library: 'sport' })
    expect(kept.headers[0]).toEqual({ Authorization: 'Bearer this-machine' })
  })

  it('is refused as whoever asked would be, failing with the studio’s sentence', async () => {
    const { studioFor, as } = studioWithRoles()
    await as('Bearer ada').createLibrary('sport', 'Sport')
    await as('Bearer ada').saveSharing('sport', {
      shares: [
        { who: 'ada@example.com', role: 'publisher' },
        { who: 'kit@example.com', role: 'viewer' },
      ],
    })
    const { ask } = answering({ widgets: () => ({ widgets: [seat] }) })
    const builder = createBuilder({ studio: STUDIO, load: loadsTheKit, studioFor, tools: { ask } })
    const refused = await built(builder, { prompt: 'Seats', library: 'sport', app: APP, login: 'Bearer kit' })
    expect(refused).toMatchObject({ status: 'failed', error: 'Only an editor or a publisher can do this: you’re a viewer of Sport.' })
    expect(await as('Bearer ada').drafts('sport')).toEqual([])
    expect(await built(builder, { prompt: 'Seats', library: 'sport', app: APP, login: 'Bearer ada' })).toMatchObject({ status: 'done' })
  })

  it('fails saving nothing when the library’s look can’t be read, as saving it again would write over it', async () => {
    const { kept, studioFor } = memoryStudio({ app: APP })
    kept.theme.sport = { '--w-accent': 'teal' }
    const failing = (headers: { headers: SentHeaders }) => ({
      ...studioFor(headers),
      theme: async () => Promise.reject(new Error('The server answered 500.')),
    })
    const { ask } = answering({ widgets: () => ({ widgets: [seat], theme: { '--w-accent': 'red' } }) })
    const failed = await built(createBuilder({ studio: STUDIO, load: loadsTheKit, studioFor: failing, tools: { ask } }), {
      prompt: 'Seats',
      library: 'sport',
    })
    expect([failed.status, failed.error]).toEqual(['failed', 'The server answered 500.'])
    expect([kept.drafts.sport, kept.theme.sport]).toEqual([undefined, { '--w-accent': 'teal' }])
  })

  it('refuses another app for a library that names one, loading neither', async () => {
    const { studioFor } = memoryStudio({ app: APP })
    const loaded: string[] = []
    const builder = createBuilder({ studio: STUDIO, load: async (address) => (loaded.push(address), loadsTheKit()), studioFor })
    const refused = await built(builder, { prompt: 'Seats', library: 'sport', app: 'https://other.example.com/app' })
    expect([refused.error, loaded]).toEqual([`sport's app is ${APP}: change it in the studio, not by a build.`, []])
  })

  it('fails saying so when the library names no app and the request doesn’t either, or the app won’t load, leaving no library', async () => {
    const { kept, studioFor } = memoryStudio()
    const builder = createBuilder({ studio: STUDIO, load: async () => ({ problem: `${APP}/app.json answered 404.` }), studioFor })
    expect((await built(builder, { prompt: 'Seats', library: 'sport' })).error).toBe(
      'sport names no app: say where its app is installed, "app", the folder its app.json is in.',
    )
    expect((await built(builder, { prompt: 'Seats', library: 'sport', app: APP })).error).toBe(`${APP}/app.json answered 404.`)
    expect(kept.libraries).toEqual([])
  })

  it('refuses a request missing what it needs, at once, in a sentence, and knows no job it didn’t start', () => {
    const { studioFor } = memoryStudio()
    const builder = createBuilder({ studio: STUDIO, load: loadsTheKit, studioFor })
    expect(builder.start({ library: 'sport' } as never).problem).toBe('Say what to build: "prompt".')
    expect(builder.start({ prompt: 'Seats' } as never).problem).toMatch(/"library"/)
    expect(builder.start({ prompt: 'Seats', library: 'sport', app: 'ftp://app.example.com' }).problem).toMatch(/"app"/)
    expect(createBuilder({ studio: () => undefined, load: loadsTheKit, studioFor }).start({ prompt: 'Seats', library: 'sport' }).problem).toBe(
      'This AI knows no studio to build for.',
    )
    expect(builder.status({ job: 'not-one' }).problem).toMatch(/^No build not-one/)
  })

  it('refuses a build past the few it runs at once, until one’s done', () => {
    const { studioFor } = memoryStudio()
    const builder = createBuilder({ studio: STUDIO, load: () => new Promise(() => {}), studioFor })
    const asked = { prompt: 'Seats', library: 'sport', app: APP }
    for (const _ of [1, 2, 3]) expect(builder.start(asked).problem).toBeUndefined()
    expect(builder.start(asked).problem).toBe('This AI is running 3 builds already: ask again once one’s done.')
  })

  it('is two routes, each answering the job, or a 400 with the sentence', async () => {
    const { studioFor } = memoryStudio({ app: APP })
    const routes = buildRoutes(createBuilder({ studio: STUDIO, load: loadsTheKit, studioFor, tools: { ask: answering({}).ask } }))
    const app = createAiApp({ routes })
    const post = (path: string, body: unknown) =>
      app.request(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    const started = (await (await post('/api/build', { prompt: 'Seats', library: 'sport' })).json()) as BuildJob
    expect((await (await post('/api/build/status', { job: started.job })).json()) as BuildJob).toMatchObject({ job: started.job, library: 'sport' })
    const refused = await post('/api/build', { library: 'sport' })
    expect([refused.status, await refused.json()]).toEqual([400, { error: 'Say what to build: "prompt".' }])
  })
})

describe('a build’s data and layout', () => {
  let feeds: { url: string; close(): void }
  let site: Awaited<ReturnType<typeof localSite>>
  beforeAll(async () => {
    const server = createServer((request, response) =>
      request.url === '/seats.json'
        ? response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ items: seats }))
        : response.writeHead(500).end(),
    )
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    feeds = { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, close: () => server.close() }
    site = await localSite()
  })
  afterAll(async () => (feeds.close(), await site.close()))

  it('reads the feeds asked for, on this machine when the builder is too, leaving out one that’s down, and keeps them', async () => {
    const { kept, studioFor } = memoryStudio({ app: APP })
    const { ask, asked } = answering({ widgets: () => ({ widgets: [seat] }) })
    const builder = createBuilder({ studio: STUDIO, load: loadsTheKit, studioFor, tools: { ask }, onThisMachine: true })
    const request = { prompt: 'Seats', library: 'sport', feeds: [`${feeds.url}/seats.json`, { url: `${feeds.url}/down.json`, label: 'Down' }] }
    const done = await built(builder, request)
    expect(done.steps.map((each) => each.text)).toContain(`Left out Down: ${feeds.url}/down.json answered 500`)
    expect(kept.samples.sport).toEqual({ feeds: [{ id: 'feed-1', url: `${feeds.url}/seats.json` }] })
    expect(JSON.stringify(asked[0]!.content)).toContain('Hartlepool')
  })

  it('reads no feed on this machine or its network unless the builder is on this machine too, saying why', async () => {
    const { studioFor } = memoryStudio({ app: APP })
    const builder = createBuilder({ studio: STUDIO, load: loadsTheKit, studioFor, tools: { ask: answering({}).ask } })
    const done = await built(builder, { prompt: 'Seats', library: 'sport', feed: `${feeds.url}/seats.json` })
    expect(done).toMatchObject({ status: 'failed', error: "127.0.0.1 isn't on the public internet." })
  })

  it('lays the library out as the site the prompt names, and leaves a layout that won’t fit out, saying why', async () => {
    const { kept, studioFor } = memoryStudio({ app: APP })
    const { ask } = answering({ widgets: () => ({ widgets: [seat] }), layout: () => ({ layout: front }) })
    const tools = { ask, site: readerOfLocalSites() }
    const builder = createBuilder({ studio: STUDIO, load: loadsTheKit, studioFor, tools })
    const done = await built(builder, { prompt: `Seats like ${site.url}`, library: 'sport' })
    expect(done).toMatchObject({ status: 'done', layout: 'front' })
    expect(kept.layouts.sport).toEqual([front])
    expect(done.steps.at(-1)).toMatchObject({ phase: 'layout', layout: 'front' })
    const unfit = answering({
      widgets: () => ({ widgets: [seat] }),
      layout: () => ({ layout: { ...front, id: 'back', sections: [{ slots: [{ id: 'x', span: {}, widget: 'nope' }] }] } }),
    })
    const again = createBuilder({ studio: STUDIO, load: loadsTheKit, studioFor, tools: { ...tools, ask: unfit.ask } })
    const left = await built(again, { prompt: `More like ${site.url}`, library: 'news', app: APP })
    expect(left).toMatchObject({ status: 'done', widgets: ['seat'] })
    expect(left.steps.at(-1)?.text).toMatch(/^No layout: Gave up on a layout after 3 tries/)
  })

  it('keeps a layout that fits on the last try, though a slot of it takes nothing from the samples', async () => {
    const { kept, studioFor } = memoryStudio({ app: APP })
    const refused = { ...front, sections: [{ slots: [{ id: 'x', span: {}, widget: 'nope' }] }] }
    const lastly = { ...front, sections: [...front.sections, { slots: [{ id: 'more', span: {}, widget: 'seat' }] }] }
    const layouts = [refused, refused, lastly]
    const { ask } = answering({ widgets: () => ({ widgets: [seat] }), layout: () => ({ layout: layouts.shift() }) })
    const builder = createBuilder({ studio: STUDIO, load: loadsTheKit, studioFor, tools: { ask, site: readerOfLocalSites() } })
    const done = await built(builder, { prompt: `Seats like ${site.url}`, library: 'sport' })
    expect(done).toMatchObject({ status: 'done', layout: 'front' })
    expect(kept.layouts.sport).toEqual([lastly])
  })

  it('adds no layout to layouts it couldn’t read, saying so, as saving it would write over them', async () => {
    const { kept, studioFor } = memoryStudio({ app: APP })
    kept.layouts.sport = [front]
    const failing = (headers: { headers: SentHeaders }) => ({
      ...studioFor(headers),
      layouts: async () => Promise.reject(new Error('The server answered 500.')),
    })
    const { ask } = answering({ widgets: () => ({ widgets: [seat] }), layout: () => ({ layout: { ...front, id: 'back' } }) })
    const builder = createBuilder({ studio: STUDIO, load: loadsTheKit, studioFor: failing, tools: { ask, site: readerOfLocalSites() } })
    const done = await built(builder, { prompt: `Seats like ${site.url}`, library: 'sport' })
    expect(done.steps.at(-1)?.text).toBe("No layout: the library's layouts couldn't be read. The server answered 500.")
    expect(kept.layouts.sport).toEqual([front])
  })
})
