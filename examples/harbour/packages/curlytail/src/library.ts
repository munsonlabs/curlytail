import { useInstalledLibrary } from '@curlytail/releases/channels'
import type { HeraldBridge } from 'harbour-bridge'
import { harbourKit } from 'harbour-kit'
import { computed, shallowRef } from 'vue'

// The library is the publication the bridge names, `herald` when it names none.
export function heraldLibrary(bridge: HeraldBridge, install: string) {
  const read = useInstalledLibrary(harbourKit, { install, library: () => bridge.publication, fallback: 'herald' })
  const ready = shallowRef(false)
  // Drawn once its layouts are in too, so the page doesn't jump from a column to its grid.
  read.ready
    .then(() => read.loadLayouts())
    .catch(() => undefined)
    .finally(() => (ready.value = true))
  const index = computed(() => read.library.value?.index.value)
  return {
    kit: read.kit,
    definitions: read.definitions,
    layouts: read.layouts,
    load: read.load,
    loadFor: read.loadFor,
    failed: computed(() => read.failed.value ?? read.library.value?.error.value),
    // Every widget by its match, loaded or not, so a story goes where it belongs before its widget's in.
    placing: computed(() => index.value?.widgets.map((entry) => read.definitions.value.find((one) => one.id === entry.id) ?? entry) ?? []),
    ready,
  }
}

export type HeraldLibrary = ReturnType<typeof heraldLibrary>
