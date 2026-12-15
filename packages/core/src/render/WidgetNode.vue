<script setup lang="ts">
import { computed } from 'vue'
import { hasTest, ifHolds } from '../definitions/match'
import type { TreeNode } from '../types'
import { useRenderer } from './renderer'

defineOptions({ name: 'CurlytailWidgetNode' })
const props = defineProps<{ node: TreeNode }>()
const { kit, readValue, clickHandler } = useRenderer()

const block = computed(() => kit().blocks[props.node.type])
const shown = computed(() => !hasTest(props.node.if) || ifHolds(props.node.if, readValue))

// `null`, not `undefined`, when neither has a value: Vue would fill `undefined` with the block's own default.
const boundValue = (name: string, path: string): unknown => readValue(path) ?? props.node.props?.[name] ?? null

// A kit's own block may not give its component the defaults its spec says, so they're given here.
const specDefaults = computed(() => Object.fromEntries(Object.entries(block.value?.props ?? {}).map(([name, prop]) => [name, prop.default])))

const drawnProps = computed(() => {
  const drawn: Record<string, unknown> = { ...specDefaults.value, ...props.node.props }
  for (const [name, path] of Object.entries(props.node.bind ?? {})) drawn[name] = boundValue(name, path)
  return drawn
})

const onClick = computed(() => clickHandler(props.node))
</script>

<template>
  <component :is="block.component" v-if="block && shown" v-bind="drawnProps" :data-node-id="node.id" :onClick="onClick">
    <template v-if="block.container">
      <WidgetNode v-for="child in node.children ?? []" :key="child.id" :node="child" />
    </template>
  </component>
</template>
