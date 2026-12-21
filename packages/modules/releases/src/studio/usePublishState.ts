import { computed } from 'vue'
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
// since what's live, and the release on Preview when it's the drafts as they are, in the newest release.
export function usePublishState(releases: ReleasesService, library: string, drafted: () => Drafted | undefined) {
  const live = releases.useLive(library)
  const preview = releases.useChannel(library, 'preview')
  const since = computed(() => {
    const now = drafted()
    return now ? changesSince(now.widgets, live.widgets) : NOTHING
  })
  const parts = computed(() => {
    const now = drafted()
    if (!now) return {}
    const made = live.release ? releases.published.channels.live?.build : undefined
    return changedParts(live, { ...now, app: { edited: now.app, made } })
  })
  const publishedAs = computed(() => {
    const now = drafted()
    const newest = releases.published.releases[0]?.number
    return now?.layouts && preview.release && preview.release === newest && draftsAre(preview, now) ? preview.release : undefined
  })
  return { live, preview, since, parts, publishedAs }
}
