import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import { defineModule } from '@curlytail/editor/host'
import { createHost } from '@curlytail/studio'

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
    expect([workspace.sampleKey({ id: 'a' }), workspace.kitSamples, workspace.ownerLook.value]).toEqual(['a', [{ id: 'kit' }], {}])
    expect(workspace.widgets.map((widget) => widget.id)).toEqual(['card'])
  })

  it('runs every module’s setup once every module’s services exist, whatever order they’re listed in', () => {
    serve()
    const seen: unknown[] = []
    const asks = defineModule({ name: 'asks', setup: (host) => seen.push(host.service<{ id: string }>('later')?.id) })
    const later = defineModule({ name: 'later', provides: () => ({ later: { id: 'there' } }) })
    createHost({ modules: [asks, later] })
    expect(seen).toEqual(['there'])
  })

  it('answers every service offering a function by a name', () => {
    serve()
    const rows = (name: string) => defineModule({ name, provides: () => ({ [name]: { addressRows: () => [name] } }) })
    const host = createHost({
      modules: [rows('releases'), defineModule({ name: 'ai', provides: () => ({ ai: { ask: () => '' } }) }), rows('webviews')],
    })
    expect(host.servicesWith<{ addressRows: () => string[] }>('addressRows').flatMap((service) => service.addressRows())).toEqual([
      'releases',
      'webviews',
    ])
  })

  it('carries what a module says of a library that’s its own: owner, title, group, kept parts and page', async () => {
    serve()
    const reels = {
      library: 'news.reels',
      kit,
      owner: 'news',
      title: 'Reels',
      keptParts: {},
      page: { url: 'https://news.example.com/reels', label: 'Reels' },
    }
    const webviews = defineModule({
      name: 'webviews',
      provides: () => ({ webviews: { workspaceFor: (id: string) => (id === reels.library ? reels : undefined) } }),
    })
    const host = createHost({ modules: [webviews], app: { id: 'stories', kit } })
    await host.readApp()
    const workspace = host.workspaceFor('news.reels')!
    expect(workspace).toMatchObject({ owner: 'news', title: 'Reels', keptParts: {}, page: { label: 'Reels' } })
    expect([workspace.sampleKey({ id: 'b' }), workspace.kitSamples]).toEqual(['b', []])
    expect(host.phoneFor('news.reels')).toMatchObject({ label: 'Reels', icon: 'i-lucide-smartphone' })
    expect(host.workspaceFor('news')!.owner).toBeUndefined()
  })

  it('edits a library with its own app where a module gives it one, else with the one built in, and says why one didn’t load', async () => {
    serve()
    const own: Record<string, unknown> = { paper: { id: 'paper-app', kit }, loading: null }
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
    expect(host.phoneFor()?.at()).toBe('https://feed.example.com/')
  })

  it('names itself from its settings, else its app, else what it’s given', async () => {
    serve({ '/api/settings': { settings: { branding: { name: 'Newsroom' } } } })
    const named = createHost({ name: 'Given', app: { id: 'stories', kit, branding: { name: 'Stories' } } })
    await named.readApp()
    await vi.waitFor(() => expect(named.branding.name.value).toBe('Newsroom'))
    serve()
    const given = createHost({ name: 'Given' })
    expect(given.branding.name.value).toBe('Given')
  })

  it('keeps a library’s fonts: a file uploaded adds its family and the stylesheet made from it, asked for again as its faces change', async () => {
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
