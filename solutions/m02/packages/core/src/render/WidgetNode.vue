<script setup>
import { computed } from 'vue'
import { builtinBlocks } from '../blocks/builtin/index.js'
import { useRenderer } from './renderer.js'

defineOptions({ name: 'WidgetNode' })

/** One node of a widget's tree: its block drawn with its props, then its children inside it. */
const props = defineProps({ node: { type: Object, required: true } })
const { readValue } = useRenderer()

const spec = computed(() => builtinBlocks[props.node.type])

/**
 * Each prop the block has: the node's own value, else the block's default; then each bound one, read from the data.
 * A bound value that's missing keeps the node's own, else `null` (not `undefined`, which Vue would fill with the
 * component's default).
 */
const values = computed(() => {
  const values = {}
  for (const [name, prop] of Object.entries(spec.value?.props ?? {})) values[name] = props.node.props?.[name] ?? prop.default
  for (const [name, path] of Object.entries(props.node.bind ?? {})) values[name] = readValue(path) ?? props.node.props?.[name] ?? null
  return values
})
</script>

<template>
  <component :is="spec.component" v-if="spec" v-bind="values" :data-node-id="node.id">
    <WidgetNode v-for="child in node.children ?? []" :key="child.id" :node="child" />
  </component>
</template>
