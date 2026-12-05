<script setup>
import { computed, toRef } from 'vue'
import WidgetNode from './WidgetNode.vue'
import { createRenderer, provideRenderer } from './renderer.js'
import { injectContext, injectKit } from '../kit/provide.js'
import { matchDefinition } from '../definitions/match.js'

defineOptions({ name: 'CurlytailWidget' })

/**
 * A widget: its definition's tree drawn from the root, with the kit's blocks, its bindings reading the kit's sources
 * set up with `data`. Given `definitions` instead of one, it draws the first whose `match` holds for the data, and its
 * `fallback` slot when none does. `kit` and `context` fall back to what `provideKit()` gave.
 */
const props = defineProps({
  kit: { type: Object, default: undefined },
  definition: { type: Object, default: undefined },
  definitions: { type: Array, default: undefined },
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

const definition = computed(() => props.definition ?? (props.definitions ? matchDefinition(props.data, props.definitions) : undefined))

provideRenderer(
  createRenderer({
    kit: () => kit.value,
    data: toRef(() => props.data),
    index: toRef(() => props.index),
    context: () => props.context ?? injectedContext,
    widget: () => definition.value?.id,
  }),
)
</script>

<template>
  <div v-if="definition" class="w-root" :data-widget="definition.id">
    <WidgetNode :node="definition.root" />
  </div>
  <slot v-else name="fallback" :data="data" />
</template>
