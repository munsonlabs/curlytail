<script setup lang="ts">
import { computed } from 'vue'
import { injectKit } from '../kit/provide'
import type { Definition, Kit, Values } from '../types'
import { createRenderer, provideRenderer } from './renderer'
import WidgetNode from './WidgetNode.vue'

defineOptions({ name: 'CurlytailWidget' })
const props = withDefaults(defineProps<{ kit?: Kit; definition: Definition; values?: Values }>(), { kit: undefined, values: () => ({}) })

const providedKit = injectKit()
const kit = computed(() => {
  const found = props.kit ?? providedKit
  if (!found) throw new Error('[curlytail] <Widget> needs a kit: pass `kit`, or call provideKit() in a component above it.')
  return found
})

provideRenderer(
  createRenderer(
    () => kit.value,
    () => props.values,
  ),
)
</script>

<template>
  <div class="w-root" :data-widget="definition.id">
    <WidgetNode :node="definition.root" />
  </div>
</template>
