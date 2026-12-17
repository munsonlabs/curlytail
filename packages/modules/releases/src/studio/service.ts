import { reactive } from 'vue'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import { type Host, madeOnce } from '@curlytail/editor/host'
import type { Channel } from '@curlytail/sdk/api'
import { type OnChannelNow, type Published, type ReleasesClient, type WebviewToPublish, releasesClient } from '../client'
import { discardable } from './changes'

export interface PublishedOf extends Published {
  library?: string
}

export type WebviewParts = { parts: Record<string, WebviewToPublish>; problem?: undefined } | { parts?: undefined; problem: string }

export interface Live extends OnChannelNow {
  read(): Promise<void>
}

export const deployedToast = (number: number, channel: Channel, note?: string) => ({
  title: `Release ${number} is ${channel === 'live' ? 'live' : 'on Preview'}`,
  icon: channel === 'live' ? 'i-lucide-radio' : 'i-lucide-eye',
  ...(note && { description: note }),
})

// Each library's releases client, the open library's releases and channels, what's live of a library, and going there.
export function releasesService(host: Host) {
  const clients = madeOnce()
  // Its kit as it's edited, and the build its app has loaded, which the server checks is still the one installed.
  const extensions = () => host.service('extensions') as { keptPaths(library: string): Promise<string[]> } | undefined
  // A library's webviews, where a module gives it some, released with it: what each sends, or why it can't go.
  const webviewParts = async (library: string): Promise<WebviewParts> =>
    (await (host.service('webviews') as { releaseParts(library: string): Promise<WebviewParts> } | undefined)?.releaseParts(library)) ?? { parts: {} }
  const clientFor = (library: string): ReleasesClient =>
    clients(library, () =>
      releasesClient(host.client, {
        kit: () => host.workspaceFor(library)!.kit,
        build: () => host.appOf(library)?.version,
        extensions: async (owner) => (await extensions()?.keptPaths(owner)) ?? [],
      }),
    )

  const published = reactive<PublishedOf>({ library: undefined, releases: [], channels: {}, deployments: [] })
  async function refreshPublished(library = published.library) {
    if (!library) return
    const answer = await clientFor(library).releases(library)
    Object.assign(published, { library, ...answer })
  }

  const channels = madeOnce()
  // What's on a library's channel: the same for every page and part that asks, read again with `read()`.
  const useChannel = (library: string, channel: Channel): Live =>
    channels(`${library} ${channel}`, () => {
      const live: Live = reactive({
        widgets: [] as Definition[],
        layouts: [] as LayoutDefinition[],
        vars: {},
        icons: {},
        release: undefined,
        async read() {
          const [now] = await Promise.all([clientFor(library).onChannel(library, channel), refreshPublished(library).catch(() => undefined)])
          Object.assign(live, now)
        },
      })
      return live
    })
  const useLive = (library: string) => useChannel(library, 'live')

  // Points a channel at a release, and reads it again: what the server noted, if anything.
  async function deploy(number: number, channel: Channel, library = published.library!) {
    const { note } = await clientFor(library).deploy(library, channel, number)
    await useChannel(library, channel).read()
    return note
  }

  // As its Layouts page shows them: what it saved, else the template's it starts from until it saves any.
  const draftedLayouts = async (library: string): Promise<LayoutDefinition[]> =>
    ((await host.client.layouts(library).catch(() => null)) ?? host.workspaceFor(library)?.layouts ?? []) as LayoutDefinition[]

  return {
    clientFor,
    webviewParts,
    draftedLayouts,
    published,
    refreshPublished,
    useChannel,
    useLive,
    deploy,
    restore: (number: number, library = published.library!) => clientFor(library).restore(library, number),
    discardable,
    liveLayouts: async (library: string) => (await clientFor(library).onChannel(library, 'live')).layouts,
    // Which of a library's channels have a release, once its releases are read: the phone offers those.
    channelsOf: (library: string) =>
      published.library === library ? { preview: !!published.channels.preview, live: !!published.channels.live } : {},
    channelUrl: (library: string, channel: Channel) => clientFor(library).channelUrl(library, channel),
  }
}

export type ReleasesService = ReturnType<typeof releasesService>
