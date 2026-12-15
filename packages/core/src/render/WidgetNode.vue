<script setup lang="ts">
import { computed } from 'vue'
import { hasTest, ifHolds } from '../definitions/match'
import { repeatPosition } from '../definitions/scope'
import type { Locals, TreeNode } from '../types'
import { useRenderer } from './renderer'

defineOptions({ name: 'CurlytailWidgetNode' })
const props = defineProps<{ node: TreeNode; locals: Locals }>()
const { kit, readValue, clickHandler } = useRenderer()
const read = (path: string): unknown => readValue(path, props.locals)

const block = computed(() => kit().blocks[props.node.type])
const shown = computed(() => !hasTest(props.node.if) || ifHolds(props.node.if, read))

// `null`, not `undefined`, when neither has a value: Vue would fill `undefined` with the block's own default.
const boundValue = (name: string, path: string): unknown => read(path) ?? props.node.props?.[name] ?? null

// A kit's own block may not give its component the defaults its spec says, so they're given here.
const specDefaults = computed(() => Object.fromEntries(Object.entries(block.value?.props ?? {}).map(([name, prop]) => [name, prop.default])))

const drawnProps = computed(() => {
  const drawn: Record<string, unknown> = { ...specDefaults.value, ...props.node.props }
  for (const [name, path] of Object.entries(props.node.bind ?? {})) drawn[name] = boundValue(name, path)
  return drawn
})

const onClick = computed(() => clickHandler(props.node, props.locals))

// An inner Repeat's item goes over an outer one's: `item` is always what the nearest list is of.
const itemLocals = (item: unknown, index: number, count: number): Locals => ({ ...props.locals, item, repeat: repeatPosition(index, count) })
</script>

<template>
  <component :is="block.component" v-if="block && shown" v-bind="drawnProps" :data-node-id="node.id" :onClick="onClick">
    <template v-if="block.repeats" #default="{ item, index, count }">
      <WidgetNode v-for="child in node.children ?? []" :key="child.id" :node="child" :locals="itemLocals(item, index, count)" />
    </template>
    <template v-else-if="block.container" #default>
      <WidgetNode v-for="child in node.children ?? []" :key="child.id" :node="child" :locals="locals" />
    </template>
  </component>
</template>
