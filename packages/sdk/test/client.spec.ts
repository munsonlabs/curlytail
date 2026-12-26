import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { createClient } from '@curlytail/sdk/client'
import { serverHeaders } from '@curlytail/sdk/login'
import { ServerError } from '@curlytail/sdk/server'

afterEach(() => vi.unstubAllGlobals())

type Answer = [status: number, body: unknown]

// A server answering each request with the next of `answers`, keeping what it was sent.
function serving(...answers: Answer[]) {
  const fetch = vi.fn(async (_url: string, _init?: RequestInit) => {
    const [status, body] = answers.shift() ?? [200, {}]
    return new Response(JSON.stringify(body), { status })
  })
  vi.stubGlobal('fetch', fetch)
  const sent = (call: number) => {
    const [url, init] = fetch.mock.calls[call]
    return { url, method: init?.method, headers: init?.headers, body: typeof init?.body === 'string' ? JSON.parse(init.body) : undefined }
  }
  return { fetch, sent }
}

describe('a studio’s server, as plain functions', () => {
  it('asks the server at its base, with the headers it’s given', async () => {
    const { sent } = serving([200, { libraries: [{ id: 'news', name: 'News', createdAt: '2026-12-01T09:00:00.000Z', widgets: 2 }] }])
    const client = createClient({ base: 'https://studio.example.com/', headers: () => serverHeaders({ CURLYTAIL_TOKEN: 's3cret' }) })
    expect(await client.libraries()).toEqual([expect.objectContaining({ id: 'news', widgets: 2 })])
    expect(sent(0)).toMatchObject({
      url: 'https://studio.example.com/api/libraries',
      method: 'GET',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer s3cret' },
    })
  })

  it('reads headers given as a function afresh with each request', async () => {
    const { sent } = serving([200, { settings: {} }], [200, { settings: {} }])
    let token = 'first'
    const client = createClient({ headers: () => ({ Authorization: `Bearer ${token}` }) })
    await client.settings()
    token = 'second'
    await client.settings()
    expect([sent(0).headers, sent(1).headers]).toMatchObject([{ Authorization: 'Bearer first' }, { Authorization: 'Bearer second' }])
  })

  it('waits for headers a function answers in time, as a token being renewed', async () => {
    const { sent } = serving([200, { settings: {} }])
    const client = createClient({ headers: async () => ({ Authorization: 'Bearer renewed' }) })
    await client.settings()
    expect(sent(0).headers).toMatchObject({ Authorization: 'Bearer renewed' })
  })

  it('tells whoever asked of a 401, a sign-in run out, before it throws', async () => {
    serving([401, { error: 'This studio is locked.' }], [403, { error: 'Not here.' }])
    const unauthorized = vi.fn()
    const client = createClient({ unauthorized })
    await expect(client.settings()).rejects.toMatchObject({ status: 401 })
    await expect(client.libraries()).rejects.toMatchObject({ status: 403 })
    expect(unauthorized).toHaveBeenCalledTimes(1)
  })

  it('makes, deletes and brings back a library at the paths the server answers', async () => {
    const { sent } = serving(
      [201, { library: { id: 'news' } }],
      [200, { removed: 'news' }],
      [200, { libraries: [] }],
      [200, { library: { id: 'news' } }],
    )
    const client = createClient()
    await client.createLibrary('news', 'News')
    await client.removeLibrary('news')
    await client.trash()
    await client.restoreLibrary('news')
    expect([0, 1, 2, 3].map((call) => `${sent(call).method} ${sent(call).url}`)).toEqual([
      'POST /api/libraries',
      'DELETE /api/libraries/news',
      'GET /api/libraries/trash',
      'POST /api/libraries/trash/news/restore',
    ])
    expect(sent(0).body).toEqual({ id: 'news', name: 'News' })
  })
})

describe('saving drafts', () => {
  it('sends the revision they were read at, then each answer’s on the next save', async () => {
    const { sent } = serving([200, { widgets: [], revision: 3 }], [200, { widgets: [], revision: 4 }], [200, { widgets: [], revision: 5 }])
    const client = createClient()
    await client.drafts('news')
    await client.saveDrafts('news', [{ id: 'card' }])
    await client.saveDrafts('news', [{ id: 'card' }, { id: 'quote' }])
    expect(sent(1).body).toEqual({ widgets: [{ id: 'card' }], revision: 3 })
    expect(sent(2).body).toEqual({ widgets: [{ id: 'card' }, { id: 'quote' }], revision: 4 })
  })

  it('keeps each library’s and each kind’s revision apart, and sends none it never saw', async () => {
    const { sent } = serving([200, { widgets: [], revision: 3 }], [200, { revision: 1 }], [200, { revision: 1 }])
    const client = createClient()
    await client.drafts('news')
    await client.saveDrafts('sport', [])
    await client.saveTheme('news', {})
    expect([sent(1).body, sent(2).body]).toEqual([{ widgets: [] }, { vars: {} }])
  })

  it('goes on from the revisions a restored snapshot answers', async () => {
    const { sent } = serving([200, { drafts: [], theme: {}, layouts: null, revisions: { drafts: 7, theme: 2, layouts: 1 } }], [200, { revision: 8 }])
    const client = createClient()
    await client.restoreHistory('news', '1765000000000')
    await client.saveDrafts('news', [])
    expect(sent(0)).toMatchObject({ method: 'POST', url: '/api/libraries/news/history/1765000000000/restore' })
    expect(sent(1).body).toEqual({ widgets: [], revision: 7 })
  })

  it('answers a 409 as a ServerError with the server’s own sentence to show, not a crash', async () => {
    const sentence = "Someone changed this library's widgets since you opened it: reload to see their changes. Yours weren't saved."
    serving([409, { error: sentence }])
    const refused = await createClient()
      .saveDrafts('news', [])
      .catch((error: unknown) => error)
    expect(refused).toBeInstanceOf(ServerError)
    expect(refused).toMatchObject({ status: 409, message: sentence })
  })

  it('says when the server answers with no sentence, or doesn’t answer at all', async () => {
    vi.stubGlobal('fetch', async () => new Response('<html>', { status: 502 }))
    await expect(createClient().libraries()).rejects.toMatchObject({ status: 502, message: 'The server answered 502.' })
    vi.stubGlobal('fetch', async () => Promise.reject(new TypeError('Failed to fetch')))
    await expect(createClient({ base: 'https://studio.example.com' }).libraries()).rejects.toMatchObject({
      status: 0,
      message: 'https://studio.example.com/api/libraries didn’t answer: is the server up?',
    })
  })

  it('says when an address answers with something that isn’t JSON, as a static host does with its page, and reads nothing as {}', async () => {
    vi.stubGlobal('fetch', async () => new Response('<!doctype html><html></html>', { status: 200 }))
    const client = createClient({ base: 'https://studio.example.com' })
    const notJsonError = (path: string) => ({
      status: 200,
      message: `https://studio.example.com${path} answered 200 with something that isn't JSON: is it the studio's API?`,
    })
    await expect(client.libraries()).rejects.toMatchObject(notJsonError('/api/libraries'))
    await expect(client.requests.readPublished('/published/news/index.json')).rejects.toMatchObject(notJsonError('/published/news/index.json'))
    vi.stubGlobal('fetch', async () => new Response(null, { status: 200 }))
    expect(await client.requests.api('DELETE', '/api/libraries/news')).toEqual({})
  })

  it('says what the server said when it refuses a published read', async () => {
    serving([404, { error: 'Nothing is published at /published/news/index.json.' }])
    await expect(createClient().requests.readPublished('/published/news/index.json')).rejects.toMatchObject({
      status: 404,
      message: 'Nothing is published at /published/news/index.json.',
    })
  })
})

describe('a module’s own client', () => {
  it('is built over the same requests, a read on its way shared and a change on its way joined', async () => {
    const { fetch } = serving([200, { releases: [] }], [201, { release: { id: 'r1' } }], [201, { release: { id: 'r2' } }])
    const { requests } = createClient()
    const releases = {
      list: (library: string) => requests.readShared(`/api/releases/${library}`),
      publish: (library: string) => requests.once(`publish:${library}`, () => requests.api('POST', `/api/releases/${library}`, {})),
    }
    const [header, overview] = await Promise.all([releases.list('news'), releases.list('news')])
    expect(header).toBe(overview)
    const [first, second] = await Promise.all([releases.publish('news'), releases.publish('news')])
    expect(first).toBe(second)
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(await releases.publish('news')).toEqual({ release: { id: 'r2' } })
  })

  it('reads what’s published with no login, as an app does, so a server on another address answers it', async () => {
    const { fetch, sent } = serving([200, { release: 3, widgets: [] }], [404, {}])
    const { requests } = createClient({ base: 'https://api.example.com', headers: { Authorization: 'Bearer s3cret' } })
    const [first, second] = await Promise.all([
      requests.readPublished('/published/news/index.json'),
      requests.readPublished('/published/news/index.json'),
    ])
    expect(first).toEqual({ release: 3, widgets: [] })
    expect(second).toBe(first)
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(sent(0)).toMatchObject({ url: 'https://api.example.com/published/news/index.json', headers: undefined })
    await expect(requests.readPublished('/published/sport/index.json')).rejects.toMatchObject({ status: 404 })
  })

  it('shares the revisions, so a save of its own and the client’s go on from each other', async () => {
    const { sent } = serving([200, { widgets: [], revision: 9 }], [200, { revision: 10 }])
    const { revisions, saveDrafts } = createClient()
    await revisions.save('news', 'drafts', '/api/releases/news/rollback', {})
    await saveDrafts('news', [])
    expect(sent(1).body).toEqual({ widgets: [], revision: 9 })
  })
})
