import { describe, expect, it, vi } from 'vite-plus/test'
import { ref, shallowRef } from 'vue'
import { createKit, type Definition, type LayoutDefinition } from '@curlytail/core'
import type { Host, PluginContext } from '@curlytail/editor/host'
import type { PageChannel } from '@curlytail/sdk/api'
import { missingParts, webviewLibrary } from '@curlytail/webviews/client'
import webviewsModule, { type AppWebview, type WebviewsService } from '@curlytail/webviews/studio'
import { pageDrafts } from '../src/studio/webviews'
import { coverOf, statusOf } from '../src/studio/webviewCover'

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

// The module's `webviews` service, on a host whose libraries have an app with `webviews`, its install's pages at
// `pages`, its server answering as `client`.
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
  const app = { kit: createKit(), webviews, webviewPages: pages }
  const host = {
    appOf: () => app,
    libraries: ref([{ id: 'gazette' }, { id: 'tribune' }]),
    settings: { addressOf: (name: string) => addresses[name] },
    origin: () => 'https://studio.example.com',
    service: (name: string) => services[name],
    client: { drafts: async () => [], layouts: async () => null, theme: async () => ({}), ...client },
    kitFor: extensions ?? ((_library: string, given: unknown) => ({ kit: shallowRef(given), extensionsRead: Promise.resolve() })),
  } as unknown as Host
  return webviewsModule.provides!(host).webviews as WebviewsService
}

interface PagePlugin {
  provides: { webviewPage: { at(channel?: PageChannel): string | undefined } }
}

// Where the editor's popped-out page opens a webview's library on `channel`, as the module's plugin gives it.
function pageAt(webviews: WebviewsService, library: string, channel?: PageChannel) {
  const plugin = webviewsModule.plugin!({ library, service: () => webviews } as unknown as PluginContext) as PagePlugin | undefined
  return plugin?.provides.webviewPage.at(channel)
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
    expect(workspace).toMatchObject({ owner: 'gazette', title: 'Reels', keptParts: { 'clip-overlay': 'overlay' } })
    expect(hostWith([reels]).workspaceFor('gazette')).toBeUndefined()
  })

  it('tell the AI what their webview gives it, and nothing of a library that isn’t one', () => {
    const ai = { guide: { bindPath: 'clip.title' } }
    const webviews = hostWith([{ ...reels, ai }])
    expect([webviews.aiOf('gazette.reels'), webviews.aiOf('gazette'), hostWith([reels]).aiOf('gazette.reels')]).toEqual([ai, undefined, undefined])
  })

  it('open where the library’s app installs their page, tried with ?preview, on a channel', () => {
    const webviews = hostWith([reels], { pages: { reels: PAGE } })
    expect(pageAt(webviews, 'gazette.reels')).toBe(`${PAGE}?preview=&library=gazette`)
    expect(pageAt(webviews, 'gazette.reels', 'preview')).toBe(`${PAGE}?preview=&library=gazette&channel=preview`)
    expect(pageAt(hostWith([reels]), 'gazette.reels')).toBeUndefined()
  })

  it('open with the query their app previews them with, the studio’s address and the library’s filled in', () => {
    const webviews = hostWith([reels], { pages: { reels: `${PAGE}?feed={studio}/published/samples/{library}/reels.json` } })
    const page = new URL(pageAt(webviews, 'gazette.reels', 'preview')!)
    expect(page.searchParams.get('feed')).toBe('https://studio.example.com/published/samples/gazette/reels.json')
    expect([page.searchParams.get('library'), page.searchParams.get('channel')]).toEqual(['gazette', 'preview'])
  })

  it('open, for an app that installs no page of one, at the address Settings keeps for it, a row there for each', () => {
    const addresses = { 'webview-reels': 'https://pages.example.com/reels/' }
    const webviews = hostWith([reels, { ...reels, id: 'stories', name: 'Stories' }], { addresses })
    expect(pageAt(webviews, 'gazette.reels')).toBe('https://pages.example.com/reels/?preview=&library=gazette')
    expect(webviews.workspaceFor('gazette.reels')!.page?.url).toBe('https://pages.example.com/reels/?preview=&library=gazette')
    expect(pageAt(hostWith([reels], { pages: { reels: PAGE }, addresses }), 'gazette.reels')).toBe(`${PAGE}?preview=&library=gazette`)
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
  })

  it('laid out by a layout of their parts, keep the widgets its slots pin, and won’t go without one', async () => {
    const card: Definition = { ...overlay, id: 'clip-card', name: 'Card' }
    const page: LayoutDefinition = {
      version: 1,
      id: 'page',
      name: 'Page',
      sections: [
        {
          id: 'top',
          slots: [
            { id: 'head', widget: 'clip-overlay' },
            { id: 'side', widget: 'clip-card' },
          ],
        },
      ],
    }
    const laidOut: AppWebview = { ...reels, widgets: [overlay, card], layouts: [page], parts: { page: { layout: 'page' } } }
    expect(hostWith([laidOut]).workspaceFor('gazette.reels')!.keptParts).toEqual({ 'clip-overlay': 'page', 'clip-card': 'page' })
    expect(missingParts(laidOut, [overlay, card], [page])).toEqual([])
    expect(missingParts(laidOut, [overlay], [page])).toEqual(['clip-card'])
    const filling: LayoutDefinition = { ...page, sections: [{ id: 'top', slots: [{ id: 'head', fill: { widgets: [{ widget: 'clip-card' }] } }] }] }
    expect(missingParts(laidOut, [overlay], [filling])).toEqual(['clip-card'])
    const repinned: LayoutDefinition = {
      ...page,
      sections: [
        {
          id: 'top',
          slots: [
            { id: 'head', widget: 'clip-overlay' },
            { id: 'more', widget: 'clip-more' },
          ],
        },
      ],
    }
    const editing = hostWith([laidOut], { client: { layouts: async () => [repinned] } })
    await editing.readKeptParts('gazette.reels')
    expect(editing.workspaceFor('gazette.reels')!.keptParts).toEqual({ 'clip-overlay': 'page', 'clip-more': 'page' })
    const lost = hostWith([laidOut], { client: { drafts: async () => [overlay], layouts: async () => [page], theme: async () => ({}) } })
    expect(await lost.releaseParts('gazette')).toEqual({
      problem: 'Reels draws clip-card, which its drafts haven’t got: put it back before publishing.',
    })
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
