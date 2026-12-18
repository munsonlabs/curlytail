import { describe, expect, it, vi } from 'vite-plus/test'
import { ref, shallowRef } from 'vue'
import { createKit, type Definition } from '@curlytail/core'
import type { Host } from '@curlytail/editor/host'
import { pageDrafts, pageOf, webviewsService } from '../src/studio/webviews'
import { keptPartsOf, missingParts, webviewLibrary } from '../src/parts'
import { coverOf, statusOf } from '../src/studio/webviewCover'
import type { AppWebview, WebviewsApp } from '../src/types/index'

const kit = createKit({ id: 'reels' })
const overlay: Definition = { version: 2, id: 'clip-overlay', name: 'Overlay', root: { id: 'title', type: 'Text', bind: { text: 'clip.title' } } }
const clip = { clip: { title: 'Tide' } }
const reels: AppWebview = {
  id: 'reels',
  name: 'Reels',
  kit,
  widgets: [overlay],
  samples: [clip],
  parts: { overlay: 'clip-overlay', groups: { layout: 'groups' } },
}
const PAGE = 'https://feed.example.com/curlytail/a1b2c3/webviews/reels/'

// A host whose libraries have an app with `webviews`, its install's pages at `pages`, its server answering as `client`.
function hostWith(
  webviews: AppWebview[],
  {
    pages = {},
    client = {},
    extensions,
    services = {},
    addresses = {},
  }: {
    pages?: Record<string, string>
    client?: object
    extensions?: Host['kitFor']
    services?: Record<string, unknown>
    addresses?: Record<string, string>
  } = {},
) {
  const app: WebviewsApp = { kit: createKit(), webviews, webviewPages: pages }
  const host = {
    appOf: () => app,
    libraries: ref([{ id: 'gazette' }, { id: 'tribune' }]),
    settings: { addressOf: (name: string) => addresses[name] },
    origin: () => 'https://studio.example.com',
    service: (name: string) => services[name],
    client: { drafts: async () => [], layouts: async () => null, theme: async () => ({}), ...client },
    kitFor: extensions ?? ((_library: string, given: unknown) => ({ kit: shallowRef(given), extensionsRead: Promise.resolve() })),
  } as unknown as Host
  return webviewsService(host)
}

describe('a library’s webviews', () => {
  it('are each a library of its own, `<library>.<webview>`, known again with whose it is', () => {
    const webviews = hostWith([reels])
    expect(webviewLibrary('gazette', reels)).toBe('gazette.reels')
    expect(webviews.list('gazette').map((webview) => webview.library)).toEqual(['gazette.reels'])
    expect(webviews.webviewOf('gazette.reels')).toMatchObject({ name: 'Reels', owner: 'gazette' })
    expect([webviews.webviewOf('gazette.nothing'), webviews.webviewOf('gazette')]).toEqual([undefined, undefined])
  })

  it('are edited with the webview’s kit, its library’s blocks added, its widgets and samples, and say they’re part of it', () => {
    const extended = createKit({ id: 'extended' })
    const kitFor = vi.fn(() => ({ kit: shallowRef(extended), extensionsRead: Promise.resolve() }))
    const workspace = hostWith([reels], { extensions: kitFor }).workspaceFor('gazette.reels')!
    expect(kitFor).toHaveBeenCalledWith('gazette', kit)
    expect(workspace.kit).toBe(extended)
    expect([workspace.widgets, workspace.samples?.value]).toEqual([[overlay], [clip]])
    expect(workspace).toMatchObject({ owner: 'gazette', title: 'Reels', group: { label: 'Webviews' }, keptParts: { 'clip-overlay': 'overlay' } })
    expect((workspace.switcher!()[0] as { label: string; checked: boolean }[]).map((item) => [item.label, item.checked])).toEqual([['Reels', true]])
    expect(hostWith([reels]).workspaceFor('gazette')).toBeUndefined()
  })

  it('open where the library’s app installs their page, tried with ?preview, on a channel', () => {
    const webview = hostWith([reels], { pages: { reels: PAGE } }).webviewOf('gazette.reels')!
    expect(pageOf(webview)).toBe(`${PAGE}?preview=&library=gazette`)
    expect(pageOf(webview, 'preview')).toBe(`${PAGE}?preview=&library=gazette&channel=preview`)
    expect(pageOf(hostWith([reels]).webviewOf('gazette.reels')!)).toBeUndefined()
  })

  it('open, for an app that installs no page of one, at the address Settings keeps for it, a row there for each', () => {
    const addresses = { 'webview-reels': 'https://pages.example.com/reels/' }
    const webviews = hostWith([reels, { ...reels, id: 'stories', name: 'Stories' }], { addresses })
    expect(pageOf(webviews.webviewOf('gazette.reels')!)).toBe('https://pages.example.com/reels/?preview=&library=gazette')
    expect(webviews.workspaceFor('gazette.reels')!.page?.url).toBe('https://pages.example.com/reels/?preview=&library=gazette')
    expect(pageOf(hostWith([reels], { pages: { reels: PAGE }, addresses }).webviewOf('gazette.reels')!)).toBe(`${PAGE}?preview=&library=gazette`)
    expect(webviews.addressRows().map((row) => [row.name, row.label])).toEqual([
      ['webview-reels', 'Reels'],
      ['webview-stories', 'Stories'],
    ])
  })

  it('go with a release, its drafts or its own to start from, in its own look, unless its page would miss a part', async () => {
    const drafted = { ...overlay, name: 'Drafted' }
    const laid = [{ id: 'groups', name: 'Groups', sections: [] }]
    const started = hostWith([reels], {
      client: { drafts: async () => [drafted], layouts: async () => laid, theme: async () => ({ accent: 'teal' }) },
    })
    expect(await started.releaseParts('gazette')).toEqual({ parts: { reels: { kit, widgets: [drafted], layouts: laid, vars: { accent: 'teal' } } } })
    expect(missingParts(reels, [overlay], laid)).toEqual([])
    expect(missingParts(reels, [], [])).toEqual(['clip-overlay', 'groups'])
    expect(await hostWith([reels]).releaseParts('gazette')).toEqual({
      problem: 'Reels draws groups, which its drafts haven’t got: put it back before publishing.',
    })
    expect(keptPartsOf(reels)).toEqual({ 'clip-overlay': 'overlay' })
  })

  it('are posted on the drafts with their library’s look under their own, and its kept extensions where it publishes them', async () => {
    const keptPaths = vi.fn(async () => ['extensions/badge.4f2a91c0/'])
    const webviews = hostWith([reels], {
      client: { theme: async (library: string) => (library === 'gazette' ? { accent: 'crimson', paper: 'ivory' } : {}), icons: async () => ({}) },
      services: { extensions: { keptPaths } },
    })
    const look = (await webviews.pageLookOf('gazette.reels'))!
    expect(keptPaths).toHaveBeenCalledWith('gazette')
    expect(pageDrafts('gazette.reels', [overlay], { accent: 'teal' }, look)).toEqual({
      library: 'gazette.reels',
      widgets: [overlay],
      vars: { accent: 'teal', paper: 'ivory' },
      icons: {},
      layouts: [],
      extensions: ['https://studio.example.com/published/gazette/extensions/badge.4f2a91c0/'],
    })
    expect((await hostWith([reels], { client: { icons: async () => ({}) } }).pageLookOf('gazette.reels'))!.extensions).toEqual([])
  })

  it('show on their card the first widget a sample takes, and whether what’s live has them', () => {
    expect([coverOf([overlay], [clip]), coverOf([], [clip])]).toEqual([{ definition: overlay, data: clip }, undefined])
    expect(statusOf(false, 'reels')).toEqual({ label: 'Not started', live: false })
    const released = { releases: [{ number: 2, webviews: ['reels'] }, { number: 1 }], channels: { live: { release: 2 } } }
    expect(statusOf(true, 'reels', released)).toEqual({ label: 'Live in release 2', live: true })
    expect(statusOf(true, 'reels', { ...released, channels: { live: { release: 1 } } })).toEqual({ label: 'Not live', live: false })
  })
})
