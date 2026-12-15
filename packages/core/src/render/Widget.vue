<script setup lang="ts">
import type { Definition } from '../types'
import WidgetNode from './WidgetNode.vue'

defineOptions({ name: 'CurlytailWidget' })
defineProps<{ definition: Definition }>()
</script>

<template>
  <div class="w-root" :data-widget="definition.id">
    <WidgetNode :node="definition.root" />
  </div>
</template>
