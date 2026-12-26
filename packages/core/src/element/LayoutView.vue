<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import Layout from '../layouts/Layout.vue'
import type { LibraryLoader, SchemePreference } from '../types'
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

// Asked for once per loader; the layout is then whichever the loader holds now, so an index kept from the last visit
// gives way to the server's as it comes.
const read = shallowRef(false)
watch(
  () => props.loader,
  async (loader, _, onCleanup) => {
    let stale = false
    onCleanup(() => (stale = true))
    read.value = false
    try {
      await loader.loadLayouts()
    } catch (error) {
      return void (stale || tellPage(props.host, { type: 'error', error, drawing: true }))
    }
    if (!stale) read.value = true
  },
  { immediate: true },
)

const chosen = computed(() => props.loader.layouts.value.find((layout) => layout.id === props.layout))
const problem = computed(() => (read.value && !chosen.value ? `The library has no layout "${props.layout}".` : undefined))
watch(problem, (said) => said && tellPage(props.host, { type: 'error', error: new Error(said), drawing: true }))

const kit = computed(() => withPageEvents(props.loader.kit.value, props.host))
</script>

<!-- Its widgets load as their items need them (`library`). The layout's root is its part: `::part(layout)`. -->
<template>
  <Layout v-if="chosen" part="layout" :kit="kit" :library="loader" :layout="chosen" :items="items" :context="context" :scheme="scheme" />
  <p v-else-if="problem" class="curlytail-problem" part="problem">{{ problem }}</p>
</template>
