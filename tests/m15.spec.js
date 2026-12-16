// @vitest-environment node
import { mkdtempSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { bearerToken, createHandler, inFolder } from '@curlytail/server'
import { fileStorage } from '@curlytail/server/node'
import { PATHS, SERVER_ROUTES, fill } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import { createClient } from '@curlytail/sdk/client'
import { serverHeaders } from '@curlytail/sdk/login'

const STUDIO = 'https://studio.example.com'
const TOKEN = 'made-up-token-for-the-tests'
const signedIn = { authorization: `Bearer ${TOKEN}` }

const folders = []
afterEach(() => {
  while (folders.length) rmSync(folders.pop(), { recursive: true, force: true })
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function aFolder() {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), 'curlytail-storage-')))
  folders.push(folder)
  return folder
}

const under = (folder) => (folder === '' ? '' : `${folder}/`)

/** Storage in a Map, the six functions as the contract says them, as a host's would. */
function memoryStorage() {
  const files = new Map()
  return {
    files,
    async read(key) {
      const file = files.get(key)
      return typeof file === 'string' || file === undefined ? file : new TextDecoder().decode(file)
    },
    async readBytes(key) {
      const file = files.get(key)
      return typeof file === 'string' ? new TextEncoder().encode(file) : file
    },
    write: async (key, text) => void files.set(key, text),
    writeBytes: async (key, bytes) => void files.set(key, bytes),
    list: async (folder) => [...files.keys()].filter((key) => key.startsWith(under(folder))).sort(),
    async remove(key) {
      for (const each of files.keys()) if (each === key || each.startsWith(`${key}/`)) files.delete(each)
    },
  }
}

/** The handler over one storage, locked with the made-up token: `ask(path, init)`, JSON and signed in unless `headers` says otherwise. */
function aStudio({ storage = memoryStorage(), auth = bearerToken(TOKEN), env } = {}) {
  const handler = createHandler({ auth })
  const ask = (path, { headers = signedIn, body, ...init } = {}) =>
    handler.fetch(
      new Request(`${STUDIO}${path}`, {
        ...init,
        headers: { 'content-type': 'application/json', ...headers },
        ...(body !== undefined && { body: typeof body === 'string' ? body : JSON.stringify(body) }),
      }),
      { storage, env },
    )
  const send = async (method, path, body) => {
    const answer = await ask(path, { method, body })
    return { status: answer.status, body: await answer.json() }
  }
  return { handler, storage, ask, send }
}

async function withLibrary(id = 'news') {
  const studio = aStudio()
  expect((await studio.send('POST', PATHS.libraries, { id, name: 'News' })).status).toBe(201)
  return studio
}

const draftsOf = (library) => fill(PATHS.drafts, { library })

describe.each([
  ['files in a folder', () => fileStorage(aFolder())],
  ['a studio’s folder of other storage', () => inFolder(fileStorage(aFolder()), 'feat-x')],
])('milestone 15: storage, as %s', (_, make) => {
  it('reads back the text written, and the bytes, as they were', async () => {
    const storage = make()
    const bytes = new Uint8Array([0, 255, 254, 128, 1])
    await storage.write('libraries/news/drafts.json', '[]')
    await storage.writeBytes('published/news/images/logo.png', bytes, 'image/png')
    expect(await storage.read('libraries/news/drafts.json')).toBe('[]')
    expect(await storage.readBytes('published/news/images/logo.png')).toEqual(bytes)
  })

  it('reads a key with nothing there as undefined, a folder’s too', async () => {
    const storage = make()
    await storage.write('libraries/news/drafts.json', '[]')
    expect(await storage.read('libraries/news/theme.json')).toBeUndefined()
    expect(await storage.readBytes('published/none.png')).toBeUndefined()
    expect(await storage.read('libraries/news')).toBeUndefined()
  })

  it('lists every key under a folder, however deep, in order, none beside it, and every key from the top', async () => {
    const storage = make()
    for (const key of ['libraries/news/theme.json', 'libraries/news/drafts.json', 'libraries/news/history/1.json', 'libraries/newsroom/drafts.json'])
      await storage.write(key, '{}')
    expect(await storage.list('libraries/news')).toEqual(['libraries/news/drafts.json', 'libraries/news/history/1.json', 'libraries/news/theme.json'])
    expect(await storage.list('libraries/sport')).toEqual([])
    expect(await storage.list('')).toHaveLength(4)
  })

  it('removes a key, or a folder with everything under it, and nothing beside it', async () => {
    const storage = make()
    for (const key of ['libraries/news/drafts.json', 'libraries/news/history/1.json', 'libraries/newsroom/drafts.json']) await storage.write(key, '{}')
    await storage.remove('libraries/news')
    await storage.remove('libraries/sport')
    expect(await storage.list('')).toEqual(['libraries/newsroom/drafts.json'])
  })

  it('refuses a key that would climb out of it, in a sentence', async () => {
    const storage = make()
    for (const key of ['../secrets.json', 'libraries/../../secrets.json', 'libraries//drafts.json', 'libraries\\drafts.json'])
      await expect(storage.read(key)).rejects.toThrow("isn't a storage key")
  })
})

describe('milestone 15: a studio’s folder of shared storage', () => {
  it('keeps every key under studios/<folder>/, listed as its own', async () => {
    const shared = memoryStorage()
    const preview = inFolder(shared, 'feat-x')
    await preview.write('libraries.json', '[]')
    expect([...shared.files.keys()]).toEqual(['studios/feat-x/libraries.json'])
    expect(await preview.list('')).toEqual(['libraries.json'])
  })

  it('is the storage as it is with no folder, and refuses a folder that isn’t a name', () => {
    const shared = memoryStorage()
    expect(inFolder(shared)).toBe(shared)
    expect(() => inFolder(shared, '../other')).toThrow("[curlytail] \"../other\" isn't a studio's folder")
  })
})

describe('milestone 15: the store', () => {
  it('makes changes take turns, so two libraries made at once are both kept', async () => {
    // Reads that take a while to arrive, as a disk's or a bucket's do: changes not taking turns would each read the list before any wrote it.
    const storage = memoryStorage()
    const read = storage.read
    storage.read = async (key) => {
      const text = await read(key)
      await new Promise((resolve) => setTimeout(resolve, 5))
      return text
    }
    const { send } = aStudio({ storage })
    const made = await Promise.all(['news', 'sport', 'weather'].map((id) => send('POST', PATHS.libraries, { id })))
    expect(made.map(({ status }) => status)).toEqual([201, 201, 201])
    const { body } = await send('GET', PATHS.libraries)
    expect(body.libraries.map(({ id }) => id).sort()).toEqual(['news', 'sport', 'weather'])
  })

  it('refuses an id that isn’t a folder’s name, or one taken, in a sentence', async () => {
    const { send } = await withLibrary()
    expect(await send('POST', PATHS.libraries, { id: 'News!' })).toEqual({ status: 400, body: { error: expect.stringContaining("isn't a library's id") } })
    expect(await send('POST', PATHS.libraries, { id: 'news' })).toEqual({ status: 409, body: { error: 'There\'s already a library "news".' } })
  })

  it('reads a broken file as its fallback', async () => {
    const { send, storage } = await withLibrary()
    await storage.write('libraries/news/drafts.json', '{ not json')
    expect((await send('GET', draftsOf('news'))).body).toEqual({ widgets: [], revision: 0 })
  })

  it('answers a library it doesn’t have 404, naming it', async () => {
    const { send } = aStudio()
    expect(await send('GET', draftsOf('sport'))).toEqual({ status: 404, body: { error: 'No library "sport" here.' } })
  })
})

describe('milestone 15: drafting', () => {
  const card = (title) => ({ id: 'card', root: { id: 'root', type: 'Card', props: { title } } })

  it('saves from the revision it has, answering the next, and refuses a save from an older one 409 in a sentence', async () => {
    const { send } = await withLibrary()
    expect((await send('GET', draftsOf('news'))).body.revision).toBe(0)
    expect(await send('PUT', draftsOf('news'), { widgets: [card('Mine')], revision: 0 })).toEqual({ status: 200, body: { widgets: [card('Mine')], revision: 1 } })
    const stale = await send('PUT', draftsOf('news'), { widgets: [card('Theirs')], revision: 0 })
    expect(stale.status).toBe(409)
    expect(stale.body.error).toBe("Someone changed this library's widgets since you opened it: reload to see their changes. Yours weren't saved.")
    expect((await send('GET', draftsOf('news'))).body).toEqual({ widgets: [card('Mine')], revision: 1 })
  })

  it('keeps a revision for each kind, so a save of the look doesn’t make the widgets stale', async () => {
    const { send } = await withLibrary()
    await send('PUT', fill(PATHS.theme, { library: 'news' }), { vars: { '--w-accent': '#07866b' }, revision: 0 })
    expect((await send('PUT', draftsOf('news'), { widgets: [], revision: 0 })).status).toBe(200)
  })

  it('snapshots every save, a burst within minutes as one, and restores one as a snapshot of its own, so it can be undone', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-03-01T10:00:00Z'))
    const { send } = await withLibrary()
    await send('PUT', draftsOf('news'), { widgets: [card('First')] })
    vi.setSystemTime(new Date('2026-03-01T10:02:00Z'))
    await send('PUT', draftsOf('news'), { widgets: [card('First, fixed')] })
    vi.setSystemTime(new Date('2026-03-01T10:10:00Z'))
    await send('PUT', draftsOf('news'), { widgets: [card('Second')] })

    const history = (await send('GET', fill(PATHS.history, { library: 'news' }))).body.history
    expect(history).toHaveLength(2)
    const [second, first] = history
    expect(first).toMatchObject({ at: '2026-03-01T10:00:00.000Z', updatedAt: '2026-03-01T10:02:00.000Z' })

    const restored = await send('POST', fill(PATHS.restoreHistory, { library: 'news', entry: first.id }))
    expect(restored.body).toMatchObject({ drafts: [card('First, fixed')], revisions: { drafts: 4 } })
    expect((await send('GET', draftsOf('news'))).body).toEqual({ widgets: [card('First, fixed')], revision: 4 })

    const after = (await send('GET', fill(PATHS.history, { library: 'news' }))).body.history
    expect(after).toHaveLength(3)
    expect(after[0].restoredFrom).toBe(first.at)
    await send('POST', fill(PATHS.restoreHistory, { library: 'news', entry: second.id }))
    expect((await send('GET', draftsOf('news'))).body.widgets).toEqual([card('Second')])
  })

  it('keeps a library’s newest 50 snapshots', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    const { send, storage } = await withLibrary()
    for (let at = 0; at < 52; at++) {
      vi.setSystemTime(new Date(Date.UTC(2026, 2, 1, 0, at * 10)))
      await send('PUT', draftsOf('news'), { widgets: [card(`Save ${at}`)] })
    }
    expect((await send('GET', fill(PATHS.history, { library: 'news' }))).body.history).toHaveLength(50)
    expect(await storage.list('libraries/news/history')).toHaveLength(51)
  })
})

describe('milestone 15: the trash', () => {
  it('moves a deleted library there with what it published, and brings it back as it was', async () => {
    const { send, ask } = await withLibrary()
    await send('PUT', draftsOf('news'), { widgets: [{ id: 'card' }] })
    expect((await ask('/api/published/news/index.json', { method: 'PUT', body: '{"widgets":[]}' })).status).toBe(201)

    expect(await send('DELETE', fill(PATHS.library, { library: 'news' }))).toEqual({ status: 200, body: { removed: 'news' } })
    expect((await send('GET', PATHS.libraries)).body.libraries).toEqual([])
    expect((await ask('/published/news/index.json')).status).toBe(404)
    const [trashed] = (await send('GET', PATHS.trash)).body.libraries
    expect(trashed).toMatchObject({ id: 'news', name: 'News', deletedAt: expect.any(String), keptUntil: expect.any(String) })
    expect(Date.parse(trashed.keptUntil) - Date.parse(trashed.deletedAt)).toBe(30 * 24 * 60 * 60 * 1000)

    expect((await send('POST', fill(PATHS.restoreLibrary, { library: 'news' }))).body.library).toMatchObject({ id: 'news', name: 'News' })
    expect((await send('GET', draftsOf('news'))).body.widgets).toEqual([{ id: 'card' }])
    expect((await ask('/published/news/index.json')).status).toBe(200)
    expect((await send('GET', PATHS.trash)).body.libraries).toEqual([])
  })

  it('refuses to bring one back over a library made since with its id, 409 in a sentence, and one that isn’t there 404', async () => {
    const { send } = await withLibrary()
    await send('DELETE', fill(PATHS.library, { library: 'news' }))
    await send('POST', PATHS.libraries, { id: 'news' })
    expect(await send('POST', fill(PATHS.restoreLibrary, { library: 'news' }))).toEqual({
      status: 409,
      body: { error: 'There\'s a library "news" already: delete it first to bring this one back.' },
    })
    expect((await send('POST', fill(PATHS.restoreLibrary, { library: 'sport' }))).status).toBe(404)
  })

  it('lets a library go for good once it’s been there 30 days, the next time the trash is read', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-03-01T10:00:00Z'))
    const { send, storage } = await withLibrary()
    await send('DELETE', fill(PATHS.library, { library: 'news' }))
    vi.setSystemTime(new Date('2026-03-31T10:00:01Z'))
    expect((await send('GET', PATHS.trash)).body.libraries).toEqual([])
    expect(await storage.list('trash')).toEqual([])
  })
})

describe('milestone 15: uploads', () => {
  const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3])
  const base64 = (bytes) => Buffer.from(bytes).toString('base64')
  const imagesOf = (library) => fill(PATHS.images, { library })

  it('keeps an image under its name and its fingerprint, once, published at an address that never changes', async () => {
    const { send, ask } = await withLibrary()
    const added = await send('POST', imagesOf('news'), { name: 'Site Logo.png', data: base64(PNG) })
    expect(added.status).toBe(201)
    const [image] = added.body.images
    expect(image.file).toMatch(/^site-logo\.[a-z0-9]{7}\.png$/)
    expect(image.url).toBe(`/published/news/images/${image.file}`)

    const served = await ask(image.url, { headers: {} })
    expect(served.headers.get('content-type')).toBe('image/png')
    expect(served.headers.get('cache-control')).toBe('public, max-age=31536000, immutable')
    expect(new Uint8Array(await served.arrayBuffer())).toEqual(PNG)

    expect((await send('POST', imagesOf('news'), { name: 'Site Logo.png', data: base64(PNG) })).body.images).toHaveLength(1)
  })

  it('checks an image by its bytes, not only its name, and its name’s ending, each refused in a sentence', async () => {
    const { send } = await withLibrary()
    const text = new TextEncoder().encode('not a picture at all')
    expect(await send('POST', imagesOf('news'), { name: 'logo.png', data: base64(text) })).toEqual({
      status: 400,
      body: { error: 'logo.png isn’t a png image: its bytes don’t start as one’s do.' },
    })
    expect((await send('POST', imagesOf('news'), { name: 'logo.exe', data: base64(PNG) })).body.error).toMatch(/^An image is a \.png/)
    expect((await send('GET', imagesOf('news'))).body.images).toEqual([])
  })
})

describe('milestone 15: locks', () => {
  it('refuses the API without the lock’s token, 401 asking for one, and lets it in with it', async () => {
    const { ask } = aStudio()
    const refused = await ask(PATHS.libraries, { headers: {} })
    expect(refused.status).toBe(401)
    expect(refused.headers.get('www-authenticate')).toMatch(/^Bearer /)
    expect((await refused.json()).error).toEqual(expect.any(String))
    expect((await ask(PATHS.libraries, { headers: { authorization: 'Bearer not-the-token' } })).status).toBe(401)
    expect((await ask(PATHS.libraries)).status).toBe(200)
  })

  it('leaves /published/ open to anyone', async () => {
    const { ask, storage } = aStudio()
    await storage.write('published/news/index.json', '{"widgets":[]}')
    const answer = await ask('/published/news/index.json', { headers: {} })
    expect(answer.status).toBe(200)
    expect(await answer.json()).toEqual({ widgets: [] })
  })

  it('reads its token from each request’s env, and lets nobody in when none is set', async () => {
    const fromEnv = bearerToken((env) => env.STUDIO_TOKEN)
    expect((await aStudio({ auth: fromEnv, env: { STUDIO_TOKEN: TOKEN } }).ask(PATHS.libraries)).status).toBe(200)
    expect((await aStudio({ auth: fromEnv, env: {} }).ask(PATHS.libraries)).status).toBe(401)
    expect((await aStudio({ auth: fromEnv, env: {} }).ask(PATHS.libraries, { headers: { authorization: 'Bearer ' } })).status).toBe(401)
  })

  it('answers a refusal 403 when the lock has nothing to ask for', async () => {
    const { ask } = aStudio({ auth: () => false })
    expect((await ask(PATHS.libraries)).status).toBe(403)
  })

  it('refuses a POST that doesn’t say it’s JSON, as a browser sends any site’s form without asking', async () => {
    const { ask } = aStudio()
    const answer = await ask(PATHS.libraries, { method: 'POST', headers: { ...signedIn, 'content-type': 'text/plain' }, body: '{"id":"news"}' })
    expect(answer.status).toBe(415)
  })

  it('has a script send the token from its environment', () => {
    expect(serverHeaders({ CURLYTAIL_TOKEN: TOKEN })).toEqual({ Authorization: `Bearer ${TOKEN}` })
    expect(serverHeaders({})).toEqual({})
  })
})

describe('milestone 15: the routes', () => {
  it('registers every route the sdk lists in SERVER_ROUTES, and none it doesn’t', () => {
    const listed = SERVER_ROUTES.flatMap((group) => group.routes.map(({ method, path }) => ({ method, path })))
    const byPath = (a, b) => `${a.path} ${a.method}`.localeCompare(`${b.path} ${b.method}`)
    expect(createHandler({ auth: () => true }).routes().toSorted(byPath)).toEqual(listed.toSorted(byPath))
  })

  it('fills in a path’s parts, encoded', () => {
    expect(fill(PATHS.drafts, { library: 'news' })).toBe('/api/libraries/news/drafts')
    expect(fill(PATHS.restoreHistory, { library: 'news', entry: '1 2' })).toBe('/api/libraries/news/history/1%202/restore')
    expect(() => fill(PATHS.drafts, {})).toThrow('[curlytail]')
  })
})

describe('milestone 15: the client', () => {
  /** Every request the client sends answered by the handler, as the network would. */
  function serving(studio) {
    vi.stubGlobal('fetch', async (url, init) => (await studio.handler.fetch(new Request(url, init), { storage: studio.storage })) ?? new Response(null, { status: 404 }))
  }

  it('makes a library and saves its drafts, each save sent with the revision it last read or saved', async () => {
    serving(aStudio())
    const client = createClient({ base: STUDIO, headers: signedIn })
    expect(await client.createLibrary('news', 'News')).toMatchObject({ id: 'news', name: 'News' })
    expect(await client.drafts('news')).toEqual([])
    expect(await client.saveDrafts('news', [{ id: 'card' }])).toMatchObject({ revision: 1 })
    expect(await client.saveDrafts('news', [{ id: 'card' }, { id: 'quote' }])).toMatchObject({ revision: 2 })
    expect(await client.libraries()).toEqual([expect.objectContaining({ id: 'news', widgets: 2 })])
  })

  it('throws what the server refused as a ServerError, the server’s own sentence and status: a 409 when someone saved since', async () => {
    serving(aStudio())
    const mine = createClient({ base: STUDIO, headers: signedIn })
    const theirs = createClient({ base: STUDIO, headers: () => signedIn })
    await mine.createLibrary('news')
    await mine.drafts('news')
    await theirs.drafts('news')
    await theirs.saveDrafts('news', [{ id: 'theirs' }])

    const refused = await mine.saveDrafts('news', [{ id: 'mine' }]).catch((error) => error)
    expect(refused).toBeInstanceOf(ServerError)
    expect(refused.status).toBe(409)
    expect(refused.message).toBe("Someone changed this library's widgets since you opened it: reload to see their changes. Yours weren't saved.")
    expect(await mine.drafts('news')).toEqual([{ id: 'theirs' }])
    expect(await mine.saveDrafts('news', [{ id: 'mine' }])).toMatchObject({ revision: 2 })
  })

  it('throws 401 with no token, and status 0 when nothing answers', async () => {
    serving(aStudio())
    await expect(createClient({ base: STUDIO }).libraries()).rejects.toMatchObject({ name: 'ServerError', status: 401 })
    vi.stubGlobal('fetch', async () => Promise.reject(new TypeError('fetch failed')))
    await expect(createClient({ base: STUDIO, headers: signedIn }).libraries()).rejects.toMatchObject({ name: 'ServerError', status: 0 })
  })

  it('goes on from a restored snapshot’s revisions, so the next save isn’t refused', async () => {
    serving(aStudio())
    const client = createClient({ base: STUDIO, headers: signedIn })
    await client.createLibrary('news')
    await client.saveDrafts('news', [{ id: 'first' }])
    const [entry] = await client.history('news')
    await client.saveDrafts('news', [{ id: 'second' }])
    expect((await client.restoreHistory('news', entry.id)).revisions.drafts).toBe(3)
    expect(await client.saveDrafts('news', [{ id: 'third' }])).toMatchObject({ revision: 4 })
  })
})
