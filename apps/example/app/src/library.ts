import { useInstalledLibrary } from '@curlytail/studio/channels'
import type { Drift } from '@curlytail/studio/channels'
import type { Bridge } from 'example-bridge'
import { exampleKit } from 'example-kit'
import { computed, onScopeDispose, shallowRef } from 'vue'

// Where the install is from the page: the app's `curlytail()` plugin puts it there.
export const INSTALL = 'curlytail/'

// The library the bridge names as its publication, `example` when it names none; ?preview may try another, or Preview.
export const LIBRARY = 'example'

// A reader never sees what's for whoever's trying the page: a development build, or a page opened with ?preview.
const FIRST_SCREEN = 6

export const tryingIt = (search = globalThis.location?.search ?? '', development = !!import.meta.env.DEV) =>
  development || new URLSearchParams(search).has('preview')

export function usePageLibrary(bridge: Bridge) {
  const read = useInstalledLibrary(exampleKit, { install: INSTALL, library: () => bridge.publication, fallback: LIBRARY })
  const ready = shallowRef(false)
  // Drawn once its layouts are in too, so the page doesn't jump from a column to its timeline; and the first screen's
  // widgets, so that screen is drawn whole rather than skeleton by skeleton. A widget comes with its components anyway,
  // but those are asked for at once beside them, not each after the widget naming it.
  read.ready
    .then((index) =>
      Promise.allSettled([
        read.loadLayouts(),
        ...index.widgets.filter((entry) => !entry.match).map((entry) => read.load(entry.id)),
        ...bridge.stories.slice(0, FIRST_SCREEN).map((story) => read.loadFor(story)),
      ]),
    )
    .catch(() => undefined)
    .finally(() => (ready.value = true))
  // Every widget, once the page is idle: the library is small, and a story on a page still to come is drawn at once.
  void read.warm()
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
    pick: (story: unknown) => read.library.value?.pick(story),
    heightFor: (widget: string, width: number) => read.library.value?.heightFor(widget, width),
    failed: computed(() => read.failed.value ?? read.library.value?.error.value),
    skipped: computed(() => read.library.value?.skipped.value ?? []),
    // Every widget by its match, loaded or not, so a story goes where it belongs before its widget's in.
    placing: computed(() => index.value?.widgets.map((entry) => read.definitions.value.find((one) => one.id === entry.id) ?? entry) ?? []),
    ready,
    drift,
  }
}

export type PageLibrary = ReturnType<typeof usePageLibrary>
