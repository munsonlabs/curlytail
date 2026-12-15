<script setup lang="ts">
import { computed, ref, toRef } from 'vue'
import { matchDefinition } from '../definitions/match'
import { injectContext, injectKit } from '../kit/provide'
import type { Definition, Kit } from '../types'
import { createRenderer, insideWidget, provideRenderer } from './renderer'
import { trackViews } from './trackViews'
import WidgetNode from './WidgetNode.vue'

defineOptions({ name: 'CurlytailWidget' })
const props = withDefaults(
  defineProps<{ kit?: Kit; definition?: Definition; definitions?: readonly Definition[]; data?: unknown; index?: number; context?: unknown }>(),
  {
    kit: undefined,
    definition: undefined,
    definitions: undefined,
    data: undefined,
    index: 0,
    context: undefined,
  },
)
defineSlots<{ fallback?(props: { data: unknown }): unknown }>()

const providedKit = injectKit()
const providedContext = injectContext()
const kit = computed(() => {
  const found = props.kit ?? providedKit
  if (!found) throw new Error('[curlytail] <Widget> needs a kit: pass `kit`, or call provideKit() in a component above it.')
  return found
})

const definition = computed(() => {
  if (props.definition) return props.definition
  if (!props.definitions) throw new Error('[curlytail] <Widget> needs a `definition` to draw, or `definitions` to pick one from by its data.')
  return matchDefinition(props.data, props.definitions)
})

const data = toRef(() => props.data)
const index = toRef(() => props.index)
const context = () => props.context ?? providedContext
// Only read while a definition is drawn: with none there's no element to view and no node to tap.
const widget = () => definition.value?.id ?? ''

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
  <div v-if="definition" ref="element" class="w-root" :data-widget="definition.id">
    <WidgetNode :node="definition.root" />
  </div>
  <slot v-else name="fallback" :data="data" />
</template>
