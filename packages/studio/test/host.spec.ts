import { createApp, h, shallowRef } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import { type HostApp, defineModule, provideHost } from '@curlytail/editor/host'
import { ModuleParts } from '@curlytail/editor'
import { createHost } from '@curlytail/studio'
import CurlytailPaw from '../src/components/CurlytailPaw.vue'
import { fakeAppService } from './fakeAppService'

const kit = createKit({ sources: [] })
const json = (body: unknown) => Response.json(body)

// The studio's server as the host asks it: settings, a library's samples kept with a feed, and the feed itself.
function serve(answers: Record<string, unknown> = {}) {
  const asked: string[] = []
  vi.stubGlobal('fetch', async (url: string | URL) => {
    const path = new URL(String(url), 'https://studio.example.com').pathname
    asked.push(path)
    if (path in answers) return json(answers[path])
    if (path === '/api/settings') return json({ settings: {} })
    if (path.endsWith('/samples')) return json({ samples: {} })
    return new Response('{}', { status: 404 })
  })
  return asked
}

afterEach(() => vi.unstubAllGlobals())

describe('createHost', () => {
  it('gives a library’s workspace its kit, its samples and their helpers, and its look', async () => {
    serve({ '/api/libraries/news/samples': { samples: { list: [{ id: 'kept', type: 'article' }] } } })
    const host = createHost({
      app: async () => ({ id: 'stories', kit, samples: [{ id: 'kit' }], widgets: [{ version: 2, id: 'card', root: { id: 'root', type: 'Text' } }] }),
    })
    expect(host.workspaceFor('news')).toBeUndefined()
    await host.readApp()
    const workspace = host.workspaceFor('news')!
    expect(workspace).toBe(host.workspaceFor('news'))
    expect(workspace.kit).toBe(kit)
    expect(workspace.samples.value).toEqual([{ id: 'kit' }])
    await vi.waitFor(() => expect(workspace.samples.value).toEqual([{ id: 'kept', type: 'article' }]))
    expect([workspace.sampleKey({ id: 'a' }), workspace.sampleType({ type: 'article' }), workspace.kitSamples, workspace.ownerLook.value]).toEqual([
      'a',
      'article',
      [{ id: 'kit' }],
      {},
    ])
    expect(workspace.widgets.map((widget) => widget.id)).toEqual(['card'])
  })

  it('says whether the person may call a route, the server’s or a module’s, by the least role it needs, and why not', async () => {
    serve({
      '/api/me': { person: 'kit@example.com', role: 'viewer', admin: false, roles: true },
      '/api/libraries': { libraries: [{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', widgets: 0, role: 'editor' }] },
    })
    const notes = defineModule({
      name: 'notes',
      routes: [
        {
          id: 'notes',
          title: 'Notes',
          about: 'A library’s notes.',
          routes: [{ method: 'PUT', path: '/api/notes/:library', role: 'publisher', does: 'Keeps them.' }],
        },
      ],
    })
    const host = createHost({ modules: [notes] })
    await host.refreshLibraries()
    const { canCall, whyNotCall } = host.access
    expect([canCall('PUT /api/libraries/:library/layouts', 'news'), canCall('PUT /api/libraries/:library/layouts', 'news.player')]).toEqual([
      true,
      true,
    ])
    expect(canCall('POST /api/libraries')).toBe(false)
    expect(whyNotCall('POST /api/libraries')).toBe('Only an editor or a publisher can do this: you’re a viewer.')
    expect(whyNotCall('PUT /api/notes/:library', 'news')).toBe('Only a publisher can do this: you’re an editor of News.')
    expect([canCall('GET /published/*'), whyNotCall('GET /api/libraries/:library/drafts', 'news')]).toEqual([true, undefined])
    expect(() => canCall('PUT /api/nowhere')).toThrow('[curlytail] No route “PUT /api/nowhere”')
  })

  it('loads nothing of a module’s part until it’s asked for, fetching a place’s parts once, then draws them at once', async () => {
    serve()
    const load = vi.fn(async () => ({ render: () => h('p', 'Drawn') }))
    const host = createHost({ modules: [defineModule({ name: 'notes', parts: { 'home-actions': load } })] })
    expect(host.partsAt('home-actions')).toHaveLength(1)
    expect(load).not.toHaveBeenCalled()
    expect(host.partsReady('home-actions')).toBe(false)
    await Promise.all([host.fetchParts('home-actions'), host.fetchParts('home-actions')])
    expect([host.partsReady('home-actions'), load.mock.calls.length]).toEqual([true, 1])
    const page = document.createElement('div')
    const app = createApp(() => h(ModuleParts, { place: 'home-actions' }))
    provideHost(app, host)
    app.mount(page)
    expect(page.textContent).toBe('Drawn')
    app.unmount()
  })

  it('says a module’s part that didn’t load, and draws its place without it', async () => {
    serve()
    const said = vi.spyOn(console, 'error').mockImplementation(() => {})
    const broken = defineModule({ name: 'broken', parts: { 'home-actions': () => Promise.reject(new Error('It answered 404')) } })
    const notes = defineModule({ name: 'notes', parts: { 'home-actions': async () => ({ render: () => h('p', 'Drawn') }) } })
    const host = createHost({ modules: [broken, notes] })
    await host.fetchParts('home-actions')
    expect(host.partsReady('home-actions')).toBe(true)
    expect(said).toHaveBeenCalledWith('A module’s part at “home-actions” didn’t load, so it’s left out:', expect.any(Error))
    said.mockRestore()
  })

  it('runs every module’s setup once every module’s services exist, whatever order they’re listed in', () => {
    serve()
    const seen: unknown[] = []
    const asks = defineModule({ name: 'asks', setup: (host) => seen.push(host.service('layouts')) })
    const later = defineModule({ name: 'later', provides: () => ({ layouts: true }) })
    createHost({ modules: [asks, later] })
    expect(seen).toEqual([true])
  })

  it('asks the modules for a library’s kit and the channels its phone offers, naming none of them', async () => {
    serve()
    const ownBlocks = createKit({ sources: [] })
    const extended = defineModule({ name: 'own-blocks', kitFor: () => ({ kit: shallowRef(ownBlocks), extensionsRead: Promise.resolve() }) })
    const channels = defineModule({ name: 'channels', channelsOf: (_host, library) => (library === 'news' ? { live: true } : {}) })
    const host = createHost({ modules: [extended, channels], app: { id: 'stories', kit }, pageUrl: 'https://app.example.com/' })
    await host.readApp()
    expect(host.kitFor('news', kit).kit.value).toBe(ownBlocks)
    expect(createHost().kitFor('news', kit).kit.value).toBe(kit)
    expect(host.phoneFor('news')!.channels).toEqual({ live: true })
  })

  it('carries what a module says of a library that’s its own: owner, title, kept parts and page', async () => {
    serve()
    const reels = {
      kit,
      owner: 'news',
      title: 'Reels',
      keptParts: {},
      page: { url: 'https://news.example.com/reels', label: 'Reels' },
    }
    const webviews = defineModule({ name: 'webviews', workspaceFor: (_host, id) => (id === 'news.reels' ? reels : undefined) })
    const host = createHost({ modules: [webviews], app: { id: 'stories', kit } })
    await host.readApp()
    const workspace = host.workspaceFor('news.reels')!
    expect(workspace).toMatchObject({ owner: 'news', title: 'Reels', keptParts: {}, page: { label: 'Reels' } })
    expect([workspace.sampleKey({ id: 'b' }), workspace.sampleType({ type: 'video' }), workspace.kitSamples]).toEqual(['b', 'video', []])
    expect(host.phoneFor('news.reels')).toMatchObject({ label: 'Reels', icon: 'i-lucide-smartphone' })
    expect(host.workspaceFor('news')!.owner).toBeUndefined()
  })

  it('saves the library’s preview files as a webview of it opens on the phone, as the app’s page does', async () => {
    const previews: string[] = []
    vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
      const { pathname } = new URL(url)
      if (pathname === '/api/libraries/news/preview' && init.method === 'PUT') previews.push(pathname)
      return json(pathname.endsWith('/samples') ? { samples: {} } : { settings: {} })
    })
    const reels = { kit, owner: 'news', page: { url: 'https://news.example.com/reels' } }
    const webviews = defineModule({ name: 'webviews', workspaceFor: (_host, id) => (id === 'news.reels' ? reels : undefined) })
    const previewFiles = () => ({ 'reels.json': { stories: [] } })
    const host = createHost({ server: 'https://studio.example.com', modules: [webviews], app: { id: 'stories', kit, previewFiles } })
    await host.readApp()
    expect(host.phoneFor('news.reels')!.at()).toBe('https://news.example.com/reels')
    await vi.waitFor(() => expect(previews).toEqual(['/api/libraries/news/preview']))
  })

  it('edits a library with its own app where a module gives it one, else with the one built in, and says why one didn’t load', async () => {
    serve()
    const own: Record<string, HostApp | null> = { paper: { id: 'paper-app', kit }, loading: null }
    const builds = defineModule({
      name: 'builds',
      provides: () => ({
        app: fakeAppService({
          appOf: (library: string) => own[library],
          problemOf: (library: string) => (library === 'broken' ? 'Its build is broken' : undefined),
        }),
      }),
    })
    const host = createHost({ modules: [builds], app: { id: 'built-in', kit } })
    await host.readApp()
    expect([host.appOf('paper')?.id, host.appOf('daily')?.id, host.appOf('loading')]).toEqual(['paper-app', 'built-in', undefined])
    expect([host.appWaiting('loading'), host.appWaiting('paper'), host.appProblemOf('broken')]).toEqual([true, false, 'Its build is broken'])
  })

  it('reads the app built in while the app service loads, not after it', async () => {
    serve()
    const asked: string[] = []
    let loaded = () => {}
    const builds = defineModule({
      name: 'builds',
      provides: () => ({ app: fakeAppService({ load: () => (asked.push('load'), new Promise<void>((resolve) => (loaded = resolve))) }) }),
    })
    const host = createHost({ modules: [builds], app: async () => (asked.push('built in'), { id: 'built-in', kit }) })
    const read = host.readApp()
    await vi.waitFor(() => expect(asked).toEqual(['load', 'built in']))
    loaded()
    await read
    expect(host.app.value?.id).toBe('built-in')
  })

  it('opens the app’s page on a library, {studio} this studio’s address, the settings’ page with none, and reads its settings by part', async () => {
    serve({ '/api/settings': { settings: { notes: { colour: 'red' }, addresses: { page: 'https://app.example.com/' } } } })
    const preview = 'https://news.example.com/front.html?from={studio}/published'
    const host = createHost({ server: 'https://studio.example.com', app: { id: 'stories', kit, preview } })
    await host.readApp()
    await vi.waitFor(() => expect(host.settings.read.value).toBe(true))
    expect(host.settings.part('notes')).toEqual({ colour: 'red' })
    expect(host.pageFor('paper', 'preview')).toBe(
      'https://news.example.com/front.html?from=https%3A%2F%2Fstudio.example.com%2Fpublished&library=paper&channel=preview',
    )
    expect(host.phoneFor()?.at()).toBe('https://app.example.com/')
  })

  it('takes back only the part it saved, so a form on another keeps what’s typed in it', async () => {
    serve({ '/api/settings': { settings: { branding: { name: 'Newsroom' }, addresses: { page: 'https://app.example.com/' } } } })
    const host = createHost({ server: 'https://studio.example.com', app: { id: 'stories', kit } })
    await vi.waitFor(() => expect(host.settings.read.value).toBe(true))
    const branding = host.settings.part('branding')
    await host.settings.savePart('addresses', { page: 'https://app.example.com/' })
    expect(host.settings.part('branding')).toBe(branding)
  })

  it('saves no settings over those it couldn’t read, saying why', async () => {
    const asked: string[] = []
    vi.stubGlobal('fetch', async (url: string | URL, init?: RequestInit) => {
      asked.push(`${init?.method ?? 'GET'} ${new URL(String(url)).pathname}`)
      return Response.json({ error: 'The server failed; its log says why.' }, { status: 500 })
    })
    const host = createHost({ server: 'https://studio.example.com', app: { id: 'stories', kit } })
    await vi.waitFor(() => expect(host.settings.read.value).toBe(true))
    expect(host.settings.readProblem.value).toMatch(/^The studio's settings couldn't be read, so nothing is saved over them/)
    await expect(host.settings.savePart('branding', { name: 'Newsroom' })).rejects.toThrow("couldn't be read")
    expect(asked.filter((each) => each.startsWith('PUT'))).toEqual([])
  })

  it('brands itself from its settings, else what it’s given, else its app, the app’s only where neither says', async () => {
    serve({ '/api/settings': { settings: { branding: { name: 'Newsroom', accent: '#d9480f', heading: '{greeting}, Newsroom' } } } })
    const named = createHost({ name: 'Given', app: { id: 'stories', kit, branding: { name: 'Stories' } } })
    await named.readApp()
    await vi.waitFor(() => expect(named.branding.name.value).toBe('Newsroom'))
    expect([named.branding.accent.value, named.branding.welcome.value.heading]).toEqual(['#d9480f', '{greeting}, Newsroom'])
    serve()
    const given = createHost({ name: 'Given', app: { id: 'stories', kit, branding: { name: 'Stories' } } })
    await given.readApp()
    expect(given.branding.name.value).toBe('Given')
    serve()
    const fromApp = createHost({ app: { id: 'stories', kit, branding: { name: 'Stories' } } })
    await fromApp.readApp()
    expect(fromApp.branding.name.value).toBe('Stories')
  })

  it('walks Curlytail’s own paw where nothing gives one, an app’s or the settings’ paw drawn over it', async () => {
    const paw = '<svg viewBox="0 0 8 8"><circle cx="4" cy="4" r="3"/></svg>'
    serve()
    const plain = createHost({ app: { id: 'stories', kit } })
    await plain.readApp()
    await vi.waitFor(() => expect(plain.branding.paw.value).toBe(CurlytailPaw))
    serve()
    const fromApp = createHost({ app: { id: 'stories', kit, branding: { paw } } })
    await fromApp.readApp()
    await vi.waitFor(() => expect(fromApp.branding.paw.value).toMatchObject({ name: 'StudioPaw' }))
    serve({ '/api/settings': { settings: { branding: { paw } } } })
    const fromSettings = createHost({ paw: CurlytailPaw, app: { id: 'stories', kit } })
    await fromSettings.readApp()
    await vi.waitFor(() => expect(fromSettings.branding.paw.value).toMatchObject({ name: 'StudioPaw' }))
  })

  it('keeps a library’s fonts, a webview’s its library’s: a file uploaded adds its family and the stylesheet made from it, asked for again as its faces change', async () => {
    const inter = { file: 'inter.woff2', family: 'Inter', weight: '400', style: 'normal' }
    let kept: Record<string, unknown> = {}
    vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
      const path = new URL(url).pathname
      if (path === '/api/libraries/news/fonts/files' && init.method === 'POST') kept = { faces: [inter], css: '/published/news/fonts.css' }
      if (path === '/api/libraries/news/fonts' && init.method === 'PUT') kept = { ...kept, ...JSON.parse(init.body as string).fonts }
      if (path.startsWith('/api/libraries/news/fonts/files/') && init.method === 'DELETE') kept = {}
      return json(path.startsWith('/api/libraries/news/fonts') ? { fonts: kept } : { settings: {} })
    })
    const host = createHost({ server: 'https://studio.example.com' })
    const fonts = host.fonts.of('news')
    expect(host.fonts.of('news.reels')).toBe(fonts)
    await fonts.read()
    expect(fonts.families()).toEqual([])
    await fonts.add([new File(['woff2'], 'inter.woff2')])
    expect(fonts.families()).toEqual(['Inter'])
    expect(fonts.madeStylesheet()).toBe('https://studio.example.com/published/news/fonts.css')
    const [stamped] = fonts.stylesheets()
    await fonts.save({ faces: [{ ...inter, family: 'Inter Display' }] })
    expect(fonts.families()).toEqual(['Inter Display'])
    expect(fonts.stylesheets()[0]).not.toBe(stamped)
    await fonts.remove('inter.woff2')
    expect(fonts.families()).toEqual([])
  })

  it('says why a library’s fonts couldn’t be read, keeping none, and asks again on the next read', async () => {
    let up = false
    vi.stubGlobal('fetch', async (url: string) => {
      const path = new URL(url).pathname
      if (path === '/api/libraries/news/fonts')
        return up ? json({ fonts: { url: 'https://fonts.example.com/news.css' } }) : Response.json({ error: 'Down' }, { status: 503 })
      return json({ settings: {} })
    })
    const fonts = createHost({ server: 'https://studio.example.com' }).fonts.of('news')
    await fonts.read()
    expect(fonts.problem()).toBeTruthy()
    expect(fonts.fonts()).toBeUndefined()
    up = true
    await fonts.read()
    expect(fonts.problem()).toBeUndefined()
    expect(fonts.stylesheets()).toEqual(['https://fonts.example.com/news.css'])
  })

  it('lists, adds and removes a library’s pictures, each with its whole address, a webview’s its library’s', async () => {
    let kept = [{ file: 'cat.png', name: 'cat.png', size: 3, url: '/published/news/images/cat.png' }]
    const asked: string[] = []
    vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
      const path = new URL(url).pathname
      asked.push(`${init.method ?? 'GET'} ${path}`)
      if (init.method === 'POST') kept = [...kept, { file: 'dog.png', name: 'dog.png', size: 3, url: '/published/news/images/dog.png' }]
      if (init.method === 'DELETE') kept = kept.filter((image) => !path.endsWith(image.file))
      return json(path.startsWith('/api/libraries/news/images') ? { images: kept } : { settings: {} })
    })
    const { images } = createHost({ server: 'https://studio.example.com' })
    const news = images.of('news')
    expect(images.of('news.page')).toBe(news)
    await news.read()
    expect(news.images().map((image) => image.url)).toEqual(['https://studio.example.com/published/news/images/cat.png'])
    await news.add([new File(['png'], 'dog.png')])
    expect(news.images().map((image) => image.file)).toEqual(['cat.png', 'dog.png'])
    await news.remove('cat.png')
    expect(news.images().map((image) => image.file)).toEqual(['dog.png'])
    expect(asked).toContain('DELETE /api/libraries/news/images/cat.png')
  })

  it('saves no change over a library’s samples it couldn’t read, nor its preview, nor shows one the server refused', async () => {
    let failing = true
    const saved: unknown[] = []
    const previews: unknown[] = []
    vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
      const { pathname } = new URL(url)
      if (pathname === '/api/libraries/news/preview') return (previews.push(JSON.parse(init.body as string)), json({}))
      if (pathname !== '/api/libraries/news/samples') return json({ settings: {} })
      if (init.method === 'PUT') return (saved.push(JSON.parse(init.body as string).samples), new Response('{}', { status: 500 }))
      return failing ? new Response('{}', { status: 500 }) : json({ samples: { list: [{ id: 'kept' }] } })
    })
    const previewFiles = ({ samples }: { samples: unknown[] }) => ({ 'samples.json': samples })
    const host = createHost({ server: 'https://studio.example.com', app: { id: 'stories', kit, samples: [{ id: 'kit' }], previewFiles } })
    await host.readApp()
    const workspace = host.workspaceFor('news')!
    await expect(workspace.setSamples([{ id: 'kit' }, { id: 'added' }])).rejects.toThrow("couldn't be read")
    await expect(workspace.resetSamples!()).rejects.toThrow("couldn't be read")
    await workspace.savePreview!()
    expect([saved, previews]).toEqual([[], []])
    failing = false
    const again = createHost({ server: 'https://studio.example.com', app: { id: 'stories', kit, samples: [{ id: 'kit' }] } })
    await again.readApp()
    const readOne = again.workspaceFor('news')!
    await expect(readOne.setSamples([{ id: 'kept' }, { id: 'added' }])).rejects.toThrow()
    expect(saved).toEqual([{ list: [{ id: 'kept' }, { id: 'added' }] }])
    expect(readOne.samples.value).toEqual([{ id: 'kept' }])
  })

  it('reads a library’s feeds as it opens, says why one didn’t load, keeps samples saved beside them, and goes back to the kit’s', async () => {
    let kept: Record<string, unknown> = { feeds: [{ id: 'home', url: 'https://feed.example.com/home' }] }
    vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
      const { hostname, pathname } = new URL(url)
      if (hostname === 'feed.example.com')
        return pathname === '/home' ? json([{ id: 'fed', type: 'article' }]) : new Response('Gone', { status: 404 })
      if (pathname === '/api/libraries/news/samples' && init.method === 'PUT') kept = JSON.parse(init.body as string).samples
      return json(pathname === '/api/libraries/news/samples' ? { samples: kept } : { settings: {} })
    })
    const host = createHost({ server: 'https://studio.example.com', app: { id: 'stories', kit, samples: [{ id: 'kit' }] } })
    await host.readApp()
    const workspace = host.workspaceFor('news')!
    await vi.waitFor(() => expect(workspace.samples.value).toEqual([{ id: 'fed', type: 'article' }]))
    const both = await workspace.setFeeds!([{ url: 'https://feed.example.com/home' }, { url: 'https://feed.example.com/gone', label: 'Gone' }])
    expect(both.error).toBeUndefined()
    expect(both.loaded[1]!.error).toMatch(/404/)
    const none = await workspace.setFeeds!([{ url: 'https://feed.example.com/gone' }])
    expect(none.error).toMatch(/404/)
    expect(workspace.samples.value).toEqual([{ id: 'fed', type: 'article' }])
    await workspace.setSamples([...workspace.samples.value, { id: 'pasted' }])
    expect([workspace.samples.value, kept.list, workspace.feeds!.value.length]).toEqual([
      [{ id: 'fed', type: 'article' }, { id: 'pasted' }],
      [{ id: 'pasted' }],
      2,
    ])
    await workspace.resetSamples!()
    expect([workspace.samples.value, workspace.ownSamples!.value]).toEqual([[{ id: 'kit' }], false])
  })
})
