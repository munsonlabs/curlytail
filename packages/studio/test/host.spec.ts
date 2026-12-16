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
    await workspace.readSamples!()
    expect(workspace.samples.value).toEqual([{ id: 'kept', type: 'article' }])
    expect([workspace.sampleKey({ id: 'a' }), workspace.kitSamples, workspace.layoutSamples, workspace.look.value]).toEqual([
      'a',
      [{ id: 'kit' }],
      [],
      {},
    ])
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
      group: { label: 'Webviews', to: '/libraries/news/webviews' },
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
    expect(workspace).toMatchObject({ owner: 'news', title: 'Reels', group: { label: 'Webviews' }, keptParts: {}, page: { label: 'Reels' } })
    expect([workspace.sampleKey({ id: 'b' }), workspace.kitSamples, workspace.layoutSamples]).toEqual(['b', [], []])
    expect(host.phoneFor('news.reels')).toMatchObject({ label: 'Reels', icon: 'i-lucide-smartphone' })
    expect(host.workspaceFor('news')!.owner).toBeUndefined()
  })

  it('edits a library with its own app where a module gives it one, else with the one built in, and says why one didn’t load', async () => {
    serve()
    const own: Record<string, unknown> = { paper: { id: 'paper-app', kit }, loading: null }
    const builds = defineModule({
      name: 'builds',
      provides: () => ({
        app: {
          load: async () => {},
          appOf: (library: string) => own[library],
          problemOf: (library: string) => (library === 'broken' ? 'Its build is broken' : undefined),
        },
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
      provides: () => ({ app: { load: () => (asked.push('load'), new Promise<void>((resolve) => (loaded = resolve))), appOf: () => undefined } }),
    })
    const host = createHost({ modules: [builds], app: async () => (asked.push('built in'), { id: 'built-in', kit }) })
    const read = host.readApp()
    await vi.waitFor(() => expect(asked).toEqual(['load', 'built in']))
    loaded()
    await read
    expect(host.app.value?.id).toBe('built-in')
  })

  it('opens the app’s page on a library, {studio} this studio’s address, the settings’ feed with none, and reads its settings by part', async () => {
    serve({ '/api/settings': { settings: { notes: { colour: 'red' }, addresses: { feed: 'https://feed.example.com/' } } } })
    const preview = 'https://news.example.com/front.html?from={studio}/published'
    const host = createHost({ server: 'https://studio.example.com', app: { id: 'stories', kit, preview } })
    await host.readApp()
    await vi.waitFor(() => expect(host.settings.read.value).toBe(true))
    expect(host.settings.part('notes')).toEqual({ colour: 'red' })
    expect(host.feedFor('paper', 'preview')).toBe(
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
})
