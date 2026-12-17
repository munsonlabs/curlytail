import { useInstalledLibrary } from '@curlytail/releases/channels'
import type { Drift } from '@curlytail/releases/channels'
import { storiesKit } from 'stories-kit'
import { computed, onScopeDispose, shallowRef } from 'vue'
import { INSTALL } from './install'

// The library the feed draws: `stories`, live, from the studio its install names; ?preview may try another, or Preview.
export const LIBRARY = 'stories'

export function libraryAsked(search = location.search) {
  const asked = new URLSearchParams(search)
  const trying = asked.has('preview')
  return { library: (trying && asked.get('library')) || LIBRARY, preview: trying && asked.get('channel') === 'preview' }
}

export function useFeedLibrary() {
  const read = useInstalledLibrary(storiesKit, { install: INSTALL, fallback: LIBRARY })
  const ready = shallowRef(false)
  // Drawn once its layouts are in too, so the page doesn't jump from a column to its grid.
  read.ready
    .then(() => read.loadLayouts())
    .catch(() => undefined)
    .finally(() => (ready.value = true))
  const drift = shallowRef<Drift | null>(null)
  const heard = (event: Event) => (drift.value = (event as CustomEvent<Drift | null>).detail)
  addEventListener('curlytail:drift', heard)
  onScopeDispose(() => removeEventListener('curlytail:drift', heard))
  const index = computed(() => read.library.value?.index.value)
  return {
    kit: read.kit,
    definitions: read.definitions,
    loadFor: read.loadFor,
    failed: computed(() => read.failed.value ?? read.library.value?.error.value),
    skipped: computed(() => read.library.value?.skipped.value ?? []),
    home: computed(() => read.layouts.value.find((layout) => layout.id === 'home')),
    // Every widget by its match, loaded or not, so a story goes where it belongs before its widget's in.
    placing: computed(() => index.value?.widgets.map((entry) => read.definitions.value.find((one) => one.id === entry.id) ?? entry) ?? []),
    ready,
    drift,
  }
}
