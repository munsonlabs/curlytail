<script setup lang="ts">
import { computed, ref, toRef } from 'vue'
import { injectContext, injectKit } from '../kit/provide'
import type { Definition, Kit } from '../types'
import { createRenderer, insideWidget, provideRenderer } from './renderer'
import { trackViews } from './trackViews'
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

const data = toRef(() => props.data)
const index = toRef(() => props.index)
const context = () => props.context ?? providedContext
const widget = () => props.definition.id

// A widget drawn inside another is part of the outer one's view, so only the outermost is tracked.
const outermost = !insideWidget()
provideRenderer(createRenderer({ kit: () => kit.value, data, index, context, widget }))

const element = ref<HTMLElement>()
if (outermost)
  trackViews({
    element,
    kit: () => kit.value,
    view: () => ({ type: 'view', widget: widget(), data: data.value, index: index.value, context: context() }),
  })
</script>

<template>
  <div ref="element" class="w-root" :data-widget="definition.id">
    <WidgetNode :node="definition.root" />
  </div>
</template>
