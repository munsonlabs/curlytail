import { useInstalledLibrary } from '@curlytail/studio/channels'
import type { Drift } from '@curlytail/studio/channels'
import type { Bridge } from 'example-bridge'
import { exampleKit } from 'example-kit'
import { computed, onScopeDispose, shallowRef } from 'vue'

// Where the install is from the page: the app's `curlytail()` plugin puts it there.
export const INSTALL = 'curlytail/'

// The library the bridge names as its publication, `example` when it names none; ?preview may try another, or Preview.
export const LIBRARY = 'example'

export function libraryAsked(bridge: Pick<Bridge, 'publication'>, search = globalThis.location?.search ?? '') {
  const asked = new URLSearchParams(search)
  const trying = asked.has('preview')
  return { library: (trying && asked.get('library')) || bridge.publication || LIBRARY, preview: trying && asked.get('channel') === 'preview' }
}

// A reader never sees what's for whoever's trying the page: a development build, or a page opened with ?preview.
export const tryingIt = (search = globalThis.location?.search ?? '', development = !!import.meta.env.DEV) =>
  development || new URLSearchParams(search).has('preview')

export function useFeedLibrary(bridge: Bridge) {
  const read = useInstalledLibrary(exampleKit, { install: INSTALL, library: () => bridge.publication, fallback: LIBRARY })
  const ready = shallowRef(false)
  // Drawn once its layouts are in too, so the page doesn't jump from a column to its timeline; and its components,
  // which a widget draws as blocks but the library loads only when asked by id, its index giving each no match.
  read.ready
    .then((index) => Promise.allSettled([read.loadLayouts(), ...index.widgets.filter((entry) => !entry.match).map((entry) => read.load(entry.id))]))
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
    layouts: read.layouts,
    load: read.load,
    loadFor: read.loadFor,
    failed: computed(() => read.failed.value ?? read.library.value?.error.value),
    skipped: computed(() => read.library.value?.skipped.value ?? []),
    // Every widget by its match, loaded or not, so a story goes where it belongs before its widget's in.
    placing: computed(() => index.value?.widgets.map((entry) => read.definitions.value.find((one) => one.id === entry.id) ?? entry) ?? []),
    ready,
    drift,
  }
}

export type FeedLibrary = ReturnType<typeof useFeedLibrary>
