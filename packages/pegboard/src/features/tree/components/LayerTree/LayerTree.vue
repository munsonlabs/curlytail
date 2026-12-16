<script setup lang="ts" generic="Node">
import { computed, nextTick, ref, useId, watch } from 'vue'
import { useAutoScroll, useDraggables, useDragging, useDropTarget } from '../../../drag/scripts/useDrag'
import LayerTreeRow from './LayerTreeRow.vue'
import { useLabels } from '../../../../composables/useLabels'
import { keyAction } from './scripts/treeKeys'
import { isRightToLeft, keyAlongText } from '../../../../utils/direction'
import { PLAIN_NODES, ancestorsOf, landingPosition, moveTo, stepMove, treeRows } from '../../scripts/treeRows'
import type { DragItem, DropAt } from '../../../../types/drag'
import type { TreeAccessors, TreeDrop, TreeId, TreeMove, TreeRow, TreeStep } from '../../../../types/tree'
import type { LayerTreeProps, TreeLanding, TreeRename } from './scripts/LayerTree.types'

const props = withDefaults(defineProps<LayerTreeProps<Node>>(), {
  idOf: PLAIN_NODES.idOf,
  labelOf: PLAIN_NODES.labelOf,
  iconOf: PLAIN_NODES.iconOf,
  childrenOf: PLAIN_NODES.childrenOf,
  canNest: () => true,
  canMove: () => true,
})
const emit = defineEmits<{
  move: [move: TreeMove]
  drop: [drop: TreeDrop]
  rename: [rename: TreeRename]
  hover: [id: TreeId | undefined]
}>()
const labels = useLabels()
const selected = defineModel<TreeId>()
const collapsed = defineModel<TreeId[]>('collapsed', { default: () => [] })

const accessors = computed<TreeAccessors<Node>>(() => ({
  idOf: props.idOf,
  labelOf: props.labelOf,
  iconOf: props.iconOf,
  childrenOf: props.childrenOf,
}))
const rows = computed(() => treeRows(props.nodes, { collapsed: new Set(collapsed.value), accessors: accessors.value }))
const rowById = (id: unknown) => rows.value.find((row) => row.id === id)
const focusable = computed(() => rowById(selected.value)?.id ?? rows.value[0]?.id)

const list = ref<HTMLOListElement>()
const rowElement = (id: TreeId) => list.value?.querySelector<HTMLElement>(`[data-tree-id="${CSS.escape(String(id))}"]`)
const focusRow = (id: TreeId) => nextTick(() => rowElement(id)?.focus())

const toggle = (id: TreeId) =>
  (collapsed.value = collapsed.value.includes(id) ? collapsed.value.filter((each) => each !== id) : [...collapsed.value, id])
const expand = (ids: (TreeId | null)[]) => (collapsed.value = collapsed.value.filter((each) => !ids.includes(each)))

// Selecting inside a closed row (on a canvas, say) opens the way to it, and brings it into view.
watch(selected, (id) => {
  if (id === undefined) return
  const ancestors = ancestorsOf(props.nodes, id, accessors.value) ?? []
  if (ancestors.some((each) => collapsed.value.includes(each))) expand(ancestors)
  nextTick(() => rowElement(id)?.scrollIntoView?.({ block: 'nearest' }))
})

function move(row: TreeRow<Node>, direction: TreeStep) {
  if (!props.canMove(row.node)) return
  const step = stepMove(rows.value, row, direction, props.canNest)
  if (!step) return
  if (direction === 'in') expand([step.parent])
  emit('move', step)
  focusRow(row.id)
}

function onKeydown(event: KeyboardEvent) {
  const row = rows.value.find((each) => String(each.id) === (event.target as HTMLElement).dataset?.treeId)
  const { altKey, metaKey, ctrlKey } = event
  const key = keyAlongText(event.key, isRightToLeft(event.currentTarget as Element))
  const action = row && keyAction(rows.value, row.id, { key, altKey, metaKey, ctrlKey })
  if (!action) return
  event.preventDefault()
  if (action.select !== undefined) {
    selected.value = action.select
    focusRow(action.select)
  }
  if (action.expand !== undefined) expand([action.expand])
  if (action.collapse !== undefined) toggle(action.collapse)
  if (action.move) move(row, action.move)
}

// Dragging: the rows carry their own id, and only this tree's are taken; or, with `landingOf`, what `itemOf` says,
// and anything dragged from anywhere that lands on a row, for the caller to make of it.
const tree = useId()
const rowOf = (element: HTMLElement) => rows.value.find((row) => String(row.id) === element.dataset.treeId)
const itemFor = (row: TreeRow<Node>): DragItem | undefined => (props.itemOf ? props.itemOf(row.node) : { tree, id: row.id })
useDraggables(list, '[data-tree-id]', (element) => {
  const row = rowOf(element)
  return row && !element.dataset.renaming && props.canMove(row.node) ? itemFor(row) : undefined
})

/** Whether `target` is the row moved or inside it, where it can't go. */
const within = (target: TreeRow<Node>, moving: TreeRow<Node>) =>
  target.id === moving.id || (ancestorsOf(props.nodes, target.id, accessors.value) ?? []).includes(moving.id)

function landingAt({ item, x, y }: DropAt): TreeLanding | undefined {
  const element = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-tree-id]')
  if (!element || !list.value?.contains(element)) return undefined
  const target = rowOf(element)
  if (!target) return undefined
  const { top, height } = element.getBoundingClientRect()
  if (props.landingOf) {
    const position = props.landingOf(item, target.node, (y - top) / height)
    return position && { id: target.id, position }
  }
  const moving = rowById(item.id)
  if (!moving || within(target, moving)) return undefined
  const position = landingPosition((y - top) / height, props.canNest(target.node))
  const place = moveTo(moving, target, position)
  return place && { id: target.id, position, place }
}

function dropped({ id, position, place }: TreeLanding, item: DragItem) {
  if (props.landingOf) {
    if (position === 'inside') expand([id])
    return emit('drop', { item, id, position })
  }
  if (!place) return
  if (place.parent !== null) expand([place.parent])
  emit('move', place)
  selected.value = place.id
}

const landing = useDropTarget(list, {
  accepts: (item) => !!props.landingOf || item.tree === tree,
  find: landingAt,
  drop: (where, { item }) => dropped(where, item),
})
useAutoScroll(list)

const sameItem = (one: DragItem | undefined, other: DragItem) =>
  !!one && Object.keys(one).length === Object.keys(other).length && Object.keys(one).every((key) => one[key] === other[key])
const dragging = useDragging((item) => rows.value.find((row) => sameItem(itemFor(row), item))?.id)
</script>

<template>
  <ol
    ref="list"
    role="tree"
    data-slot="root"
    class="layer-tree"
    :aria-label="label ?? labels.layerTreeLabel"
    @keydown="onKeydown"
    @pointerleave="emit('hover', undefined)"
  >
    <LayerTreeRow
      v-for="row in rows"
      :key="row.id"
      :row="row"
      :selected="row.id === selected"
      :focusable="row.id === focusable"
      :landing="landing?.id === row.id ? landing.position : undefined"
      :dimmed="dragging === row.id"
      :renamable="renamable"
      :ui="ui"
      @select="selected = row.id"
      @toggle="toggle(row.id)"
      @rename="(name) => emit('rename', { id: row.id, label: name })"
      @pointerenter="emit('hover', row.id)"
    >
      <template #label>
        <slot name="label" :node="row.node" :row="row" :selected="row.id === selected">{{ row.label }}</slot>
      </template>
      <template #actions>
        <slot name="actions" :node="row.node" :row="row" :selected="row.id === selected" />
      </template>
    </LayerTreeRow>
  </ol>
</template>

<style scoped src="./styles/LayerTree.css"></style>
