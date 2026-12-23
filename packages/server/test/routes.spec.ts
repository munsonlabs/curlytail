// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vite-plus/test'
import { PATHS, SERVER_ROUTES } from '@curlytail/sdk/api'
import { createHandler, memoryStorage } from '../src/index'
import { tokenAuth } from './tokenAuth'

const TOKEN = { authorization: 'Bearer s3cret' }

let storage: ReturnType<typeof memoryStorage>
let handler: ReturnType<typeof createHandler>

beforeEach(() => {
  storage = memoryStorage()
  handler = createHandler({ auth: tokenAuth('s3cret') })
})

async function ask(method: string, path: string, body?: unknown, headers: Record<string, string> = TOKEN) {
  const request = new Request(`https://studio.example.com${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...headers },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  })
  const response = (await handler.fetch(request, { storage }))!
  const text = await response.text()
  return { status: response.status, headers: response.headers, body: text && JSON.parse(text) }
}

const makeNews = () => ask('POST', '/api/libraries', { id: 'news', name: 'News' })

describe('the libraries', () => {
  it('are made with an id and a name, and listed with how many widgets each has', async () => {
    expect(await makeNews()).toMatchObject({ status: 201, body: { library: { id: 'news', name: 'News' } } })
    await ask('PUT', '/api/libraries/news/drafts', { widgets: [{ id: 'card' }, { id: 'quote' }] })
    expect((await ask('GET', '/api/libraries')).body.libraries).toEqual([expect.objectContaining({ id: 'news', name: 'News', widgets: 2 })])
  })

  it('refuse a bad id, a name over 80 characters, a taken id or one the server keeps, with a sentence', async () => {
    expect(await ask('POST', '/api/libraries', { id: 'Daily News' })).toMatchObject({
      status: 400,
      body: { error: '"Daily News" isn\'t a library\'s id: lowercase letters, digits and dashes.' },
    })
    expect((await ask('POST', '/api/libraries', { id: 7 })).body.error).toBe("7 isn't a library's id: lowercase letters, digits and dashes.")
    expect((await ask('POST', '/api/libraries', null)).status).toBe(400)
    expect((await ask('POST', '/api/libraries', { id: 'trash' })).status).toBe(400)
    expect(await ask('POST', '/api/libraries', { id: 'news', name: 'N'.repeat(81) })).toMatchObject({
      status: 400,
      body: { error: "A library's name is at most 80 characters, as every page that lists it shows it whole." },
    })
    await makeNews()
    expect(await makeNews()).toMatchObject({ status: 409, body: { error: 'There\'s already a library "news".' } })
  })

  it('are summed up all at once, each with its drafts, samples, look and webviews', async () => {
    await makeNews()
    await ask('PUT', '/api/libraries/news/drafts', { widgets: [{ id: 'card' }] })
    await ask('PUT', '/api/libraries/news/samples', { samples: { list: [{ title: 'Rain' }] } })
    await ask('PUT', '/api/libraries/news/theme', { vars: { '--w-accent': '#07866b' } })
    await ask('PUT', '/api/libraries/news.player/drafts', { widgets: [{ id: 'clip' }] })
    expect((await ask('GET', '/api/libraries/summary')).body).toEqual({
      libraries: [
        expect.objectContaining({
          id: 'news',
          widgets: 1,
          drafts: [{ id: 'card' }],
          samples: [{ title: 'Rain' }],
          look: { vars: { '--w-accent': '#07866b' }, icons: {} },
          parts: ['player'],
        }),
      ],
    })
  })

  it('go to the trash when deleted, and come back from it', async () => {
    await makeNews()
    await ask('PUT', '/api/libraries/news/drafts', { widgets: [{ id: 'card' }] })
    expect(await ask('DELETE', '/api/libraries/news')).toMatchObject({ status: 200, body: { removed: 'news' } })
    expect((await ask('GET', '/api/libraries')).body.libraries).toEqual([])
    expect((await ask('GET', '/api/libraries/news/drafts')).status).toBe(404)
    expect((await ask('GET', '/api/libraries/trash')).body.libraries).toEqual([
      expect.objectContaining({ id: 'news', deletedAt: expect.any(String) }),
    ])
    expect(await ask('POST', '/api/libraries/trash/news/restore')).toMatchObject({ status: 200, body: { library: { id: 'news' } } })
    expect((await ask('GET', '/api/libraries/news/drafts')).body.widgets).toEqual([{ id: 'card' }])
    expect((await ask('POST', '/api/libraries/trash/news/restore')).status).toBe(404)
    expect((await ask('DELETE', '/api/libraries/sport')).status).toBe(404)
    expect((await ask('DELETE', '/api/libraries/news.player')).body.error).toBe('A webview goes with its library: delete news.')
  })
})

describe('what a library keeps while it’s edited', () => {
  beforeEach(makeNews)

  it('answers each kind with its revision, and a save made from it with the next', async () => {
    expect((await ask('GET', '/api/libraries/news/drafts')).body).toEqual({ widgets: [], revision: 0 })
    expect((await ask('GET', '/api/libraries/news/layouts')).body).toEqual({ layouts: null, revision: 0 })
    expect((await ask('GET', '/api/libraries/news/theme')).body).toEqual({ vars: {}, revision: 0 })
    expect((await ask('PUT', '/api/libraries/news/drafts', { widgets: [{ id: 'card' }], revision: 0 })).body).toEqual({
      widgets: [{ id: 'card' }],
      revision: 1,
    })
    expect((await ask('PUT', '/api/libraries/news/layouts', { layouts: [], revision: 0 })).body.revision).toBe(1)
  })

  it('refuses a save from an older revision with a 409 in a sentence, writing nothing over', async () => {
    await ask('PUT', '/api/libraries/news/drafts', { widgets: [{ id: 'theirs' }], revision: 0 })
    expect(await ask('PUT', '/api/libraries/news/drafts', { widgets: [{ id: 'mine' }], revision: 0 })).toMatchObject({
      status: 409,
      body: { error: "Someone changed this library's widgets since you opened it: reload to see their changes. Yours weren't saved." },
    })
    expect((await ask('GET', '/api/libraries/news/drafts')).body.widgets).toEqual([{ id: 'theirs' }])
  })

  it('refuses what isn’t the kind it saves', async () => {
    expect((await ask('PUT', '/api/libraries/news/drafts', { widgets: {} })).body.error).toBe('Send { widgets: [...] }.')
    expect((await ask('PUT', '/api/libraries/news/theme', { vars: [] })).body.error).toBe('Send { vars: {...} }.')
    expect((await ask('PUT', '/api/libraries/news/drafts', 'widgets')).status).toBe(400)
  })

  it('keeps a webview’s drafts under its library, and none for a library that isn’t there', async () => {
    await ask('PUT', '/api/libraries/news.player/drafts', { widgets: [{ id: 'overlay' }] })
    expect((await ask('GET', '/api/libraries/news.player/drafts')).body.widgets).toEqual([{ id: 'overlay' }])
    expect(await ask('GET', '/api/libraries/sport/drafts')).toMatchObject({ status: 404, body: { error: 'No library "sport" here.' } })
  })

  it('keeps an icon set and samples, checked, a feed given an id of its own', async () => {
    expect((await ask('PUT', '/api/libraries/news/icons', { icons: { base: 'lucide', custom: { star: '<svg></svg>' } } })).status).toBe(200)
    expect((await ask('GET', '/api/libraries/news/icons')).body.icons).toEqual({ base: 'lucide', custom: { star: '<svg></svg>' } })
    expect((await ask('PUT', '/api/libraries/news/icons', { icons: { custom: { star: '<p>' } } })).body.error).toBe('"star" isn’t an SVG.')
    expect(
      (await ask('PUT', '/api/libraries/news/samples', { samples: { feeds: [{ url: 'https://example.com/feed', label: 'Home' }] } })).body,
    ).toEqual({
      samples: { feeds: [{ id: 'home', url: 'https://example.com/feed', label: 'Home' }] },
    })
    expect((await ask('PUT', '/api/libraries/news/samples', { samples: { feeds: [{ url: 'file:///etc' }] } })).status).toBe(400)
  })

  it('keeps the template’s look as the library last took it, none to begin with, checked, and forgets it with null', async () => {
    expect((await ask('GET', '/api/libraries/news/theme/template')).body.template).toBeNull()
    await ask('PUT', '/api/libraries/news/theme/template', { template: { base: { '--w-accent': '#07866b' } } })
    expect((await ask('GET', '/api/libraries/news/theme/template')).body.template).toEqual({ base: { '--w-accent': '#07866b' } })
    expect((await ask('PUT', '/api/libraries/news/theme/template', { template: { base: { '--w-accent': 1 } } })).status).toBe(400)
    await ask('PUT', '/api/libraries/news/theme/template', { template: null })
    expect((await ask('GET', '/api/libraries/news/theme/template')).body.template).toBeNull()
  })

  it('keeps a history of its saves, and makes one the drafts again', async () => {
    await ask('PUT', '/api/libraries/news/drafts', { widgets: [{ id: 'card' }] })
    const [first] = (await ask('GET', '/api/libraries/news/history')).body.history
    expect((await ask('GET', `/api/libraries/news/history/${first.id}`)).body.snapshot.drafts).toEqual([{ id: 'card' }])
    expect((await ask('GET', '/api/libraries/news/history/12345')).status).toBe(404)
    expect((await ask('POST', `/api/libraries/news/history/${first.id}/restore`)).body).toMatchObject({
      drafts: [{ id: 'card' }],
      revisions: { drafts: 2 },
    })
  })

  it('publishes its preview’s files, open and never kept, and only its own', async () => {
    expect((await ask('PUT', '/api/libraries/news/preview', { files: { 'feed.json': { stories: [] } } })).body).toEqual({ saved: true })
    const read = await ask('GET', '/published/samples/news/feed.json', undefined, {})
    expect(read).toMatchObject({ status: 200, body: { stories: [] } })
    expect(read.headers.get('cache-control')).toBe('no-store')
    expect((await ask('GET', '/published/samples/news/missing.json', undefined, {})).status).toBe(404)
    expect((await ask('GET', '/published/samples/../libraries.json', undefined, {})).status).toBe(404)
    expect((await ask('PUT', '/api/libraries/news.player/preview', { files: {} })).body.error).toBe('A webview has its library’s preview.')
    expect((await ask('PUT', '/api/libraries/news/preview', { files: { '../x.json': {} } })).body.error).toContain('"../x.json"')
    expect((await ask('PUT', '/api/libraries/news/preview', { files: [] })).status).toBe(400)
  })
})

describe('the studio’s settings', () => {
  it('are kept as they’re sent, its addresses and branding', async () => {
    const settings = { addresses: { feed: 'https://example.com/feed' }, branding: { name: 'Newsroom', accent: '#07866b' } }
    expect((await ask('PUT', '/api/settings', { settings })).body).toEqual({ settings })
    expect((await ask('GET', '/api/settings')).body).toEqual({ settings })
  })

  it('refuse what isn’t as it should be, with a sentence naming it', async () => {
    const logo = `<svg>${'x'.repeat(50_001)}</svg>`
    expect(await ask('PUT', '/api/settings', { settings: { branding: { logo } } })).toMatchObject({
      status: 400,
      body: { error: 'The logo is over 50 KB.' },
    })
    expect((await ask('PUT', '/api/settings', { settings: { branding: { paw: '<img>' } } })).body.error).toBe('The paw is an SVG.')
    expect((await ask('PUT', '/api/settings', { settings: { branding: { accent: 'teal' } } })).body.error).toBe(
      'The accent is a colour, like #07866b.',
    )
    expect((await ask('PUT', '/api/settings', { settings: { addresses: { feed: 'javascript:alert(1)' } } })).body.error).toBe(
      'The address for "feed" is an http(s) one.',
    )
    expect((await ask('PUT', '/api/settings', { settings: { theme: 'dark' } })).body.error).toBe('"theme" isn’t a setting.')
    expect((await ask('GET', '/api/settings')).body).toEqual({ settings: {} })
  })
})

describe('every route', () => {
  it('has its path from the sdk’s PATHS', () => {
    const paths: string[] = Object.values(PATHS)
    expect(handler.routes().filter(({ path }) => !paths.includes(path))).toEqual([])
  })

  it('needs the least role the sdk’s route table says, so the studio turns off what the server would refuse', () => {
    const listed = SERVER_ROUTES.flatMap((group) => group.routes).map(({ method, path, role }) => ({ method, path, ...(role && { role }) }))
    expect(handler.routes()).toEqual(expect.arrayContaining(listed))
    expect(handler.routes()).toHaveLength(listed.length)
  })

  it('needs no login under /published/, for /api/health or where to sign in, and one for the rest once an auth is set', async () => {
    for (const { method, path } of handler.routes()) {
      const filled = path
        .replace(':library', 'news')
        .replace(':file', 'logo.k3x9a2b.png')
        .replace(':snapshot', '1')
        .replace(':name', 'feed.json')
        .replace('*', 'news/index.json')
      const { status } = await ask(method, filled, method === 'GET' ? undefined : {}, {})
      if (path.startsWith('/published/') || path === '/api/health' || path.startsWith('/.well-known/')) expect([200, 404]).toContain(status)
      else expect([method, path, status]).toEqual([method, path, 401])
    }
  })
})
