<script setup>
import { computed } from 'vue'
import { ifHolds } from '../definitions/match.js'
import { useRenderer } from './renderer.js'

defineOptions({ name: 'WidgetNode' })

/**
 * One node of a widget's tree: its block, from the kit, drawn with its props, then its children inside it. A node with
 * an `on.click` runs its action when tapped; one with an `if` is drawn only while its test holds.
 */
const props = defineProps({ node: { type: Object, required: true } })
const { kit, readValue, clickHandler } = useRenderer()

const spec = computed(() => kit().blocks[props.node.type])
const shown = computed(() => !!spec.value && (!props.node.if || ifHolds(props.node.if, readValue)))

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

const onClick = computed(() => clickHandler(props.node))
</script>

<template>
  <component :is="spec.component" v-if="shown" v-bind="values" :data-node-id="node.id" :class="{ 'is-clickable': onClick }" :onClick="onClick">
    <WidgetNode v-for="child in node.children ?? []" :key="child.id" :node="child" />
  </component>
</template>
