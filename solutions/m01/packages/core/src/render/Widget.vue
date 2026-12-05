<script setup>
import WidgetNode from './WidgetNode.vue'

defineOptions({ name: 'CurlytailWidget' })

/** A widget: its definition's tree, drawn from the root. */
defineProps({ definition: { type: Object, required: true } })
</script>

<template>
  <div class="w-root" :data-widget="definition.id">
    <WidgetNode :node="definition.root" />
  </div>
</template>
