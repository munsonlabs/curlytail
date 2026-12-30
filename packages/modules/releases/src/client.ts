import type { BuiltApp, Definition, IconSet, Kit, LayoutDefinition, TokenValues } from '@curlytail/core'
import { createPublication, withoutTemplate } from '@curlytail/core/editing'
import type { Channel } from '@curlytail/sdk/api'
import type { Client } from '@curlytail/sdk/client'
import type { WebviewToPublish } from '@curlytail/editor/host'
import { releasePaths } from './paths'
import type { ChannelIndex, Channels, DescribedRelease, Deployment, Release, Revisions, WidgetVersion } from './types/index'

export type { Channels, DescribedRelease, Deployment, Release, WidgetVersion } from './types/index'

export interface Published {
  releases: DescribedRelease[]
  channels: Channels
  deployments: Deployment[]
}

export interface ToPublish {
  widgets: Definition[]
  note?: string
  layouts?: readonly LayoutDefinition[] | null
  vars?: TokenValues
  icons?: IconSet
  // Each of the library's webviews, by id, released with it, made with its own kit.
  webviews?: Record<string, WebviewToPublish>
}

// What's on a channel, as an app gets it, with each of its webviews' widgets by id; empty when nothing's there.
export interface OnChannelNow {
  release?: number
  widgets: Definition[]
  layouts: LayoutDefinition[]
  vars: TokenValues
  icons: IconSet | Record<string, never>
  webviews: Record<string, Definition[]>
}

// A release made the drafts again. Undo puts back the widgets, look, layouts and icons it replaced, but not the
// extensions it took off the library's list.
export interface Restored {
  widgets: Definition[]
  extensionsTakenOff: string[]
  undo(): Promise<void>
}

// What Undo saves back: the drafts, their look, layouts and icons as they were.
interface DraftsSnapshot {
  widgets: unknown[]
  vars: Record<string, unknown>
  layouts: unknown[] | null
  icons: Record<string, unknown>
}

interface ReleasesClientOptions {
  // Asked as each release is made: a library's kit gains its own blocks once they're read.
  kit: (library: string) => Kit
  // The build of the library's app the page was opened with, which the server refuses if another is installed now.
  build?: (library: string) => string | undefined
  // The library's own blocks' kept copies, a release names so an app loads the very code it went out with.
  extensions?: (library: string) => Promise<readonly string[]>
}

export function releasesClient(client: Client, { kit, build, extensions }: ReleasesClientOptions) {
  const { api, readShared, readPublished, once } = client.requests
  const { sawAll } = client.revisions

  async function publishNow(library: string, { widgets, note, layouts, vars, icons, webviews = {} }: ToPublish): Promise<Release> {
    const kept = await extensions?.(library)
    const shared = { publishedAt: new Date(), icons, ...(kept?.length && { extensions: kept }) }
    const publication = createPublication(kit(library), widgets, { ...shared, vars })
    // A webview publishes with its library's icons and extensions, in its library's look under its own, as its drafts draw.
    const parts = Object.entries(webviews).map(([id, webview]) => [
      id,
      {
        publication: createPublication(webview.kit, webview.widgets, { ...shared, vars: { ...vars, ...webview.vars } }),
        ...(webview.layouts?.length && { layouts: webview.layouts.map(withoutTemplate) }),
      },
    ])
    const editedWith = build?.(library)
    const body = {
      publication,
      ...(note && { note }),
      // What a copy knows of the template it came from is the studio's, never a reader's.
      ...(layouts?.length && { layouts: layouts.map(withoutTemplate) }),
      ...(parts.length && { webviews: Object.fromEntries(parts) }),
      ...(editedWith && { build: editedWith }),
    }
    return (await api<{ release: Release }>('POST', releasePaths.releases(library), body)).release
  }

  const read = <Kept>(library: string, file: string) => readPublished<Kept>(releasePaths.published(library, file))

  // By each widget's file: a bundle names them from its own folder. One that can't be read leaves each to its file.
  async function bundled(library: string, index: ChannelIndex): Promise<Map<string, Definition>> {
    if (!index.bundle) return new Map()
    const folder = index.bundle.file.replace(/[^/]*$/, '')
    const widgets = await read<Record<string, Definition>>(library, index.bundle.file).catch(() => ({}))
    return new Map(Object.entries(widgets).map(([file, widget]) => [folder + file, widget]))
  }

  async function widgetsOf(library: string, index: ChannelIndex): Promise<Definition[]> {
    const inBundle = await bundled(library, index)
    return Promise.all(index.widgets.map(async (entry) => inBundle.get(entry.file) ?? read<Definition>(library, entry.file)))
  }

  // A webview's widgets on a channel, from its own index; none where it can't be read.
  async function webviewOnChannel(library: string, channel: Channel, webview: string): Promise<Definition[]> {
    const index = await readPublished<ChannelIndex>(releasePaths.channelIndex(library, channel, webview)).catch(() => undefined)
    return index ? widgetsOf(library, index) : []
  }

  async function onChannel(library: string, channel: Channel): Promise<OnChannelNow> {
    const index = await readPublished<ChannelIndex>(releasePaths.channelIndex(library, channel)).catch(() => undefined)
    if (!index) return { widgets: [], layouts: [], vars: {}, icons: {}, webviews: {} }
    const [widgets, layouts, webviews] = await Promise.all([
      widgetsOf(library, index),
      index.layouts ? read<LayoutDefinition[]>(library, index.layouts) : [],
      Promise.all((index.webviews ?? []).map(async (id) => [id, await webviewOnChannel(library, channel, id)] as const)),
    ])
    return { release: index.release, widgets, layouts, vars: index.vars ?? {}, icons: index.icons ?? {}, webviews: Object.fromEntries(webviews) }
  }

  async function putBack<Answer>(path: string, library: string, body?: unknown): Promise<Answer> {
    const answer = await api<Answer & { revisions: Revisions }>('POST', path, body)
    sawAll(library, answer)
    return answer
  }

  async function draftsSnapshot(library: string): Promise<DraftsSnapshot> {
    const [widgets, vars, layouts, icons] = await Promise.all([
      client.drafts(library),
      client.theme(library),
      client.layouts(library),
      client.icons(library),
    ])
    return { widgets, vars, layouts, icons }
  }

  async function saveDraftsSnapshot(library: string, { widgets, vars, layouts, icons }: DraftsSnapshot) {
    await client.saveDrafts(library, widgets)
    await client.saveTheme(library, vars)
    // None saved means the template's were shown, and a library can't go back to none: the release's stay.
    if (layouts) await client.saveLayouts(library, layouts)
    await client.saveIcons(library, icons)
  }

  // What it replaces is read just before, for Undo; saved from the revisions the restore answered, so a save since is
  // refused rather than lost.
  async function restore(library: string, release: number): Promise<Restored> {
    const before = await draftsSnapshot(library)
    const answer = await putBack<Omit<Restored, 'undo'>>(releasePaths.restore(library, release), library)
    return { ...answer, undo: () => saveDraftsSnapshot(library, before) }
  }

  return {
    releases: (library: string) => readShared<Published>(releasePaths.releases(library)),
    // Pressed twice, it's one release.
    publish: (library: string, toPublish: ToPublish) => once(`publish ${library}`, () => publishNow(library, toPublish)),
    deploy: (library: string, channel: Channel, release: number) =>
      once(`deploy ${library} ${channel} ${release}`, () =>
        api<{ channels: Channels; note?: string }>('POST', releasePaths.channel(library, channel), { release }),
      ),
    restore,
    versions: async (library: string, widget: string) =>
      (await api<{ versions: WidgetVersion[] }>('GET', releasePaths.versions(library, widget))).versions,
    version: async (library: string, widget: string, version: number) =>
      (await api<{ definition: Definition }>('GET', releasePaths.version(library, widget, version))).definition,
    rollback: async (library: string, widget: string, version: number) =>
      (await putBack<{ widgets: Definition[] }>(releasePaths.rollback(library, widget), library, { version })).widgets,
    onChannel,
    builds: async (library: string) => (await api<{ builds: BuiltApp[] }>('GET', releasePaths.builds(library))).builds,
    channelUrl: (library: string, channel: Channel) =>
      `${client.base || globalThis.location?.origin || ''}${releasePaths.channelIndex(library, channel)}`,
  }
}

export type ReleasesClient = ReturnType<typeof releasesClient>
