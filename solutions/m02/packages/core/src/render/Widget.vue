<script setup>
import WidgetNode from './WidgetNode.vue'
import { createRenderer, provideRenderer } from './renderer.js'

defineOptions({ name: 'CurlytailWidget' })

/** A widget: its definition's tree, drawn from the root, its bindings reading `values`, by source. */
const props = defineProps({
  definition: { type: Object, required: true },
  values: { type: Object, default: () => ({}) },
})

provideRenderer(createRenderer({ values: () => props.values }))
</script>

<template>
  <div class="w-root" :data-widget="definition.id">
    <WidgetNode :node="definition.root" />
  </div>
</template>
