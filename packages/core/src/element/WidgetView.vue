<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import Widget from '../render/Widget.vue'
import type { Definition, LibraryLoader, SchemePreference } from '../types'
import { tellPage, withPageEvents } from './pageEvents'

defineOptions({ name: 'CurlytailWidgetView' })
const props = defineProps<{
  loader: LibraryLoader
  host: HTMLElement
  widget?: string
  data?: unknown
  context?: unknown
  scheme?: SchemePreference
  eager?: boolean
}>()

// The one named, else the one its data matches, once it's loaded; what can't be is told to the page, as the track is.
// A load asked for since wins, however slow this one is.
const definition = shallowRef<Definition>()
const loading = shallowRef(true)
watch(
  () => [props.loader, props.widget, props.data] as const,
  async ([loader, widget, data], _, onCleanup) => {
    let stale = false
    onCleanup(() => (stale = true))
    // A widget already drawn stays while the next loads; only a first load has a skeleton.
    loading.value = !definition.value
    try {
      const loaded = widget ? await loader.load(widget) : await loader.loadFor(data)
      if (stale) return
      if (widget && !loaded) throw new Error(`The library has no widget "${widget}" this app can draw`)
      definition.value = loaded
    } catch (error) {
      if (stale) return
      definition.value = undefined
      tellPage(props.host, { type: 'error', error, drawing: true, ...(widget && { widget }) })
    } finally {
      if (!stale) loading.value = false
    }
  },
  { immediate: true },
)

const kit = computed(() => withPageEvents(props.loader.kit.value, props.host))

// While its widget loads, a skeleton as tall as that widget last drew at this width, so the page round it doesn't move.
const FIRST_GUESS = '6rem'
const waitingHeight = computed(() => {
  const id = props.widget ?? props.loader.pick(props.data)
  const height = id === undefined ? undefined : props.loader.heightFor(id, props.host.clientWidth)
  return height ? `${height}px` : FIRST_GUESS
})
</script>

<!-- The widget's own root is its part, so a page places and themes it from outside: `::part(widget)`. -->
<template>
  <Widget
    v-if="definition"
    part="widget"
    :kit="kit"
    :definition="definition"
    :definitions="loader.definitions.value"
    :data="data"
    :context="context"
    :scheme="scheme"
    :eager="eager"
  />
  <div v-else-if="loading" part="widget" class="w-root" data-skeleton aria-busy="true">
    <div class="w-skeleton" :style="{ height: waitingHeight }"></div>
  </div>
</template>
