<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import Layout from '../layouts/Layout.vue'
import type { LayoutDefinition, LibraryLoader, SchemePreference } from '../types'
import { tellPage, withPageEvents } from './pageEvents'

defineOptions({ name: 'CurlytailLayoutView' })
const props = defineProps<{
  loader: LibraryLoader
  host: HTMLElement
  layout: string
  items: readonly unknown[]
  context?: unknown
  scheme?: SchemePreference
}>()

const chosen = shallowRef<LayoutDefinition>()
const problem = shallowRef<string>()

// A layout asked for since wins, however slow this one's load is.
watch(
  () => [props.loader, props.layout] as const,
  async ([loader, id], _, onCleanup) => {
    let stale = false
    onCleanup(() => (stale = true))
    chosen.value = problem.value = undefined
    let layouts: readonly LayoutDefinition[]
    try {
      layouts = await loader.loadLayouts()
    } catch (error) {
      return void (stale || tellPage(props.host, { type: 'error', error, drawing: true }))
    }
    if (stale) return
    const found = layouts.find((layout) => layout.id === id)
    if (found) return void (chosen.value = found)
    problem.value = `The library has no layout "${id}".`
    tellPage(props.host, { type: 'error', error: new Error(problem.value), drawing: true })
  },
  { immediate: true },
)

const kit = computed(() => withPageEvents(props.loader.kit.value, props.host))
</script>

<!-- Its widgets load as their items need them (`library`). The layout's root is its part: `::part(layout)`. -->
<template>
  <Layout v-if="chosen" part="layout" :kit="kit" :library="loader" :layout="chosen" :items="items" :context="context" :scheme="scheme" />
  <p v-else-if="problem" class="curlytail-problem" part="problem">{{ problem }}</p>
</template>
