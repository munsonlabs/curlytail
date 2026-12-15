<script setup lang="ts">
import { computed } from 'vue'
import { builtinBlocks } from '../blocks/builtin'
import type { TreeNode } from '../types'

defineOptions({ name: 'CurlytailWidgetNode' })
const props = defineProps<{ node: TreeNode }>()

const block = computed(() => builtinBlocks[props.node.type])
</script>

<template>
  <component :is="block.component" v-if="block" v-bind="node.props" :data-node-id="node.id">
    <template v-if="block.container">
      <WidgetNode v-for="child in node.children ?? []" :key="child.id" :node="child" />
    </template>
  </component>
</template>
