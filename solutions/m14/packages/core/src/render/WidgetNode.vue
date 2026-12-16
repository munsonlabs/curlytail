<script setup>
import { computed } from 'vue'
import { ifHolds } from '../definitions/match.js'
import { slotOf } from '../definitions/slots.js'
import { repeatPosition } from '../scope.js'
import { useRenderer } from './renderer.js'

defineOptions({ name: 'WidgetNode' })

/**
 * One node of a widget's tree: its block, from the kit, drawn with its props, then its children inside it, each in the
 * slot it names. A node with an `on.click` runs its action when tapped; one with an `if` is drawn only while its test
 * holds. `locals` are the values read before the kit's sources: inside a Repeat, `item` and `repeat`.
 */
const props = defineProps({
  node: { type: Object, required: true },
  locals: { type: Object, required: true },
})
const { kit, readValue, clickHandler } = useRenderer()
const read = (path) => readValue(path, props.locals)

const spec = computed(() => kit().blocks[props.node.type])
const shown = computed(() => !!spec.value && (!props.node.if || ifHolds(props.node.if, read)))

/**
 * Each prop the block has: the node's own value, else the block's default; then each bound one, read from the data.
 * A bound value that's missing keeps the node's own, else `null` (not `undefined`, which Vue would fill with the
 * component's default).
 */
const values = computed(() => {
  const values = {}
  for (const [name, prop] of Object.entries(spec.value?.props ?? {})) values[name] = props.node.props?.[name] ?? prop.default
  for (const [name, path] of Object.entries(props.node.bind ?? {})) values[name] = read(path) ?? props.node.props?.[name] ?? null
  return values
})

const onClick = computed(() => clickHandler(props.node, props.locals))

// A block that repeats (a Repeat) draws its children once per item, each reading `item` and `repeat`.
const repeats = computed(() => !!spec.value?.repeats)

/** A container's children by the slot each goes in: `{ default: [...], header: [...] }`. */
const slotted = computed(() => {
  const groups = {}
  if (!spec.value?.container || repeats.value) return groups
  for (const child of props.node.children ?? []) (groups[slotOf(child)] ??= []).push(child)
  return groups
})
</script>

<template>
  <component :is="spec.component" v-if="shown" v-bind="values" :data-node-id="node.id" :class="{ 'is-clickable': onClick }" :onClick="onClick">
    <template v-if="repeats && node.children?.length" #default="{ item, index, count }">
      <WidgetNode v-for="child in node.children" :key="child.id" :node="child" :locals="{ ...locals, item, repeat: repeatPosition(index, count) }" />
    </template>
    <template v-for="(children, name) in slotted" :key="name" #[name]>
      <WidgetNode v-for="child in children" :key="child.id" :node="child" :locals="locals" />
    </template>
  </component>
</template>
