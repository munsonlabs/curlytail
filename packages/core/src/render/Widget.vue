<script setup lang="ts">
import { computed, toRef } from 'vue'
import { injectContext, injectKit } from '../kit/provide'
import type { Definition, Kit } from '../types'
import { createRenderer, provideRenderer } from './renderer'
import WidgetNode from './WidgetNode.vue'

defineOptions({ name: 'CurlytailWidget' })
const props = withDefaults(defineProps<{ kit?: Kit; definition: Definition; data?: unknown; index?: number; context?: unknown }>(), {
  kit: undefined,
  data: undefined,
  index: 0,
  context: undefined,
})

const providedKit = injectKit()
const providedContext = injectContext()
const kit = computed(() => {
  const found = props.kit ?? providedKit
  if (!found) throw new Error('[curlytail] <Widget> needs a kit: pass `kit`, or call provideKit() in a component above it.')
  return found
})

provideRenderer(
  createRenderer({
    kit: () => kit.value,
    data: toRef(() => props.data),
    index: toRef(() => props.index),
    context: () => props.context ?? providedContext,
  }),
)
</script>

<template>
  <div class="w-root" :data-widget="definition.id">
    <WidgetNode :node="definition.root" />
  </div>
</template>
