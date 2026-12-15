<script setup lang="ts">
import type { Definition, Values } from '../types'
import { createRenderer, provideRenderer } from './renderer'
import WidgetNode from './WidgetNode.vue'

defineOptions({ name: 'CurlytailWidget' })
const props = withDefaults(defineProps<{ definition: Definition; values?: Values }>(), { values: () => ({}) })

provideRenderer(createRenderer(() => props.values))
</script>

<template>
  <div class="w-root" :data-widget="definition.id">
    <WidgetNode :node="definition.root" />
  </div>
</template>
