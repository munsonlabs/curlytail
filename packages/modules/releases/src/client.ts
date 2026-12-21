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

// What's on a channel, as an app gets it; empty when nothing's there.
export interface OnChannelNow {
  release?: number
  widgets: Definition[]
  layouts: LayoutDefinition[]
  vars: TokenValues
  icons: IconSet | Record<string, never>
}

interface ReleasesClientOptions {
  // Asked as each release is made: a library's kit gains its own blocks once they're read.
  kit: () => Kit
  // The build of the app the page was opened with, which the server refuses if another is installed now.
  build?: () => string | undefined
  // The library's own blocks' kept copies, a release names so an app loads the very code it went out with.
  extensions?: (library: string) => Promise<readonly string[]>
}

export function releasesClient(client: Client, { kit, build, extensions }: ReleasesClientOptions) {
  const { api, readShared, readPublished, once } = client.requests
  const { sawAll } = client.revisions

  async function publishNow(library: string, { widgets, note, layouts, vars, icons, webviews = {} }: ToPublish): Promise<Release> {
    const kept = await extensions?.(library)
    const shared = { publishedAt: new Date(), icons, ...(kept?.length && { extensions: kept }) }
    const publication = createPublication(kit(), widgets, { ...shared, vars })
    // A webview publishes with its library's icons and extensions, in its library's look under its own, as its drafts draw.
    const parts = Object.entries(webviews).map(([id, webview]) => [
      id,
      {
        publication: createPublication(webview.kit, webview.widgets, { ...shared, vars: { ...vars, ...webview.vars } }),
        ...(webview.layouts?.length && { layouts: webview.layouts.map(withoutTemplate) }),
      },
    ])
    const editedWith = build?.()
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

  async function onChannel(library: string, channel: Channel): Promise<OnChannelNow> {
    const index = await readPublished<ChannelIndex>(releasePaths.channelIndex(library, channel)).catch(() => undefined)
    if (!index) return { widgets: [], layouts: [], vars: {}, icons: {} }
    const widgets = await Promise.all(index.widgets.map(async (entry) => entry.definition ?? read<Definition>(library, entry.file)))
    const layouts = index.layouts ? await read<LayoutDefinition[]>(library, index.layouts) : []
    return { release: index.release, widgets, layouts, vars: index.vars ?? {}, icons: index.icons ?? {} }
  }

  async function putBack(path: string, library: string, body?: unknown): Promise<Definition[]> {
    const answer = await api<{ widgets: Definition[]; revisions: Revisions }>('POST', path, body)
    sawAll(library, answer)
    return answer.widgets
  }

  return {
    releases: (library: string) => readShared<Published>(releasePaths.releases(library)),
    // Pressed twice, it's one release.
    publish: (library: string, toPublish: ToPublish) => once(`publish ${library}`, () => publishNow(library, toPublish)),
    deploy: (library: string, channel: Channel, release: number) =>
      once(`deploy ${library} ${channel} ${release}`, () =>
        api<{ channels: Channels; note?: string }>('POST', releasePaths.channel(library, channel), { release }),
      ),
    restore: (library: string, release: number) => putBack(releasePaths.restore(library, release), library),
    versions: async (library: string, widget: string) =>
      (await api<{ versions: WidgetVersion[] }>('GET', releasePaths.versions(library, widget))).versions,
    version: async (library: string, widget: string, version: number) =>
      (await api<{ definition: Definition }>('GET', releasePaths.version(library, widget, version))).definition,
    rollback: (library: string, widget: string, version: number) => putBack(releasePaths.rollback(library, widget), library, { version }),
    onChannel,
    builds: async (library: string) => (await api<{ builds: BuiltApp[] }>('GET', releasePaths.builds(library))).builds,
    channelUrl: (library: string, channel: Channel) =>
      `${client.base || globalThis.location?.origin || ''}${releasePaths.channelIndex(library, channel)}`,
  }
}

export type ReleasesClient = ReturnType<typeof releasesClient>
