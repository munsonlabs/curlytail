import { computed, shallowRef } from 'vue'
import type { Definition, IconSet, LayoutDefinition, TokenValues } from '@curlytail/core'
import { type Since, changesSince } from './changes'
import { changedParts, draftsAre } from './live'
import type { ReleasesService } from './service'

// What's drafted, as a page has it: its layouts once they're read, as a release carries them too.
export interface Drafted {
  widgets: readonly Definition[]
  vars?: TokenValues
  icons?: IconSet
  layouts?: readonly LayoutDefinition[]
  // The build the library's app has loaded: what's live made for another is a reason to publish again.
  app?: string
}

const NOTHING: Since = { added: [], changed: [], removed: [] }

// Where a library's drafts stand against what's live and on Preview, for every place that publishes them: what's changed
// since what's live, and the release on Preview when it's the drafts as they are, in the newest release. Its webviews'
// drafts count too, as a release carries them: read as it starts, and again with `readWebviews`.
export function usePublishState(releases: ReleasesService, library: string, drafted: () => Drafted | undefined) {
  const live = releases.useLive(library)
  const preview = releases.useChannel(library, 'preview')
  const webviews = shallowRef<Record<string, readonly Definition[]>>()
  async function readWebviews() {
    const { parts } = await releases.webviewParts(library)
    webviews.value = parts ? Object.fromEntries(Object.entries(parts).map(([id, part]) => [id, part.widgets])) : undefined
  }
  void readWebviews().catch(() => undefined)
  const since = computed(() => {
    const now = drafted()
    return now ? changesSince(now.widgets, live.widgets) : NOTHING
  })
  const parts = computed(() => {
    const now = drafted()
    if (!now) return {}
    const made = live.release ? releases.published.channels.live?.build : undefined
    return changedParts(live, { ...now, webviews: webviews.value, app: { edited: now.app, made } })
  })
  const publishedAs = computed(() => {
    const now = drafted()
    const newest = releases.published.releases[0]?.number
    const withWebviews = now && { ...now, webviews: webviews.value }
    return withWebviews?.layouts && preview.release && preview.release === newest && draftsAre(preview, withWebviews) ? preview.release : undefined
  })
  return { live, preview, since, parts, publishedAs, readWebviews }
}
