<script setup>
import { computed, toRef } from 'vue'
import WidgetNode from './WidgetNode.vue'
import { createRenderer, provideRenderer } from './renderer.js'
import { injectContext, injectKit } from '../kit/provide.js'

defineOptions({ name: 'CurlytailWidget' })

/**
 * A widget: its definition's tree drawn from the root, with the kit's blocks, its bindings reading the kit's sources
 * set up with `data`. `kit` and `context` fall back to what `provideKit()` gave.
 */
const props = defineProps({
  kit: { type: Object, default: undefined },
  definition: { type: Object, required: true },
  data: { type: null, required: true },
  index: { type: Number, default: 0 },
  context: { type: null, required: false },
})

const injectedKit = injectKit()
const injectedContext = injectContext()
const kit = computed(() => {
  const found = props.kit ?? injectedKit
  if (!found) throw new Error('[curlytail] <Widget> needs a kit: pass `kit` or call provideKit()')
  return found
})

provideRenderer(
  createRenderer({
    kit: () => kit.value,
    data: toRef(() => props.data),
    index: toRef(() => props.index),
    context: () => props.context ?? injectedContext,
    widget: () => props.definition.id,
  }),
)
</script>

<template>
  <div class="w-root" :data-widget="definition.id">
    <WidgetNode :node="definition.root" />
  </div>
</template>
