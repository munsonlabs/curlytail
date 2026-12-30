import { reactive } from 'vue'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import { type Host, type WebviewParts, madeOnce } from '@curlytail/editor/host'
import type { Channel } from '@curlytail/sdk/api'
import { type OnChannelNow, type Published, releasesClient } from '../client'
import { discardable } from './changes'

export interface PublishedOf extends Published {
  library?: string
}

export interface Live extends OnChannelNow {
  read(): Promise<void>
}

export const deployedToast = (number: number, channel: Channel, note?: string) => ({
  title: `Release ${number} is ${channel === 'live' ? 'live' : 'on Preview'}`,
  icon: channel === 'live' ? 'i-lucide-radio' : 'i-lucide-eye',
  ...(note && { description: note }),
})

// The releases client, the open library's releases and channels, what's live of a library, and going there.
export function releasesService(host: Host) {
  // A library's webviews, where a module gives it some, released with it: what each sends, or why it can't go.
  const webviewParts = async (library: string): Promise<WebviewParts> => (await host.service('webviews')?.releaseParts(library)) ?? { parts: {} }
  const client = releasesClient(host.client, {
    kit: (library) => host.workspaceFor(library)!.kit,
    build: (library) => host.appOf(library)?.version,
    extensions: async (library) => (await host.service('extensions')?.keptPaths(library)) ?? [],
  })

  const published = reactive<PublishedOf>({ library: undefined, releases: [], channels: {}, deployments: [] })
  async function refreshPublished(library = published.library) {
    if (!library) return
    const answer = await client.releases(library)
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
        webviews: {},
        release: undefined,
        async read() {
          const [now] = await Promise.all([client.onChannel(library, channel), refreshPublished(library).catch(() => undefined)])
          Object.assign(live, now)
        },
      })
      return live
    })
  const useLive = (library: string) => useChannel(library, 'live')

  // Points a channel at a release, and reads it again: what the server noted, if anything.
  async function deploy(library: string, channel: Channel, number: number) {
    const { note } = await client.deploy(library, channel, number)
    await useChannel(library, channel).read()
    return note
  }

  // As its Layouts page shows them: what it saved, else the template's it starts from until it saves any. Layouts that
  // couldn't be read throw, so the template's are never published in their place.
  const draftedLayouts = async (library: string): Promise<LayoutDefinition[]> =>
    ((await host.client.layouts(library)) ?? host.workspaceFor(library)?.layouts ?? []) as LayoutDefinition[]

  return {
    client,
    releases: client.releases,
    webviewParts,
    draftedLayouts,
    published,
    refreshPublished,
    useChannel,
    useLive,
    deploy,
    restore: (library: string, number: number) => client.restore(library, number),
    discardable,
    liveLayouts: async (library: string) => (await client.onChannel(library, 'live')).layouts,
    // Which of a library's channels have a release, once its releases are read: the phone offers those.
    channelsOf: (library: string) =>
      published.library === library ? { preview: !!published.channels.preview, live: !!published.channels.live } : {},
    channelUrl: (library: string, channel: Channel) => client.channelUrl(library, channel),
  }
}

export type ReleasesService = ReturnType<typeof releasesService>

// Its own parts read all of it, where the map types it only as far as other modules may rely on it.
export const releasesOf = (host: Pick<Host, 'service'>) => host.service('releases') as ReleasesService
