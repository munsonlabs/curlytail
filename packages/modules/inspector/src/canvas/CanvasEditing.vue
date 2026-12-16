<script setup lang="ts">
import { computed } from 'vue'
import { ContextMenu, useCopy, useShortcuts } from '@curlytail/pegboard'
import type { BaseMenuItem, ContextMenuItem } from '@curlytail/pegboard'
import { useDraggables, useDragging } from '@curlytail/pegboard/drag'
import { useSelectedNode } from '../editing/useSelectedNode'

interface AiService {
  ask(prompt: string): void
}

const { studio, node, duplicate, move, removeOrHide, menu } = useSelectedNode()
const selecting = computed(() => studio.pointer === 'select')

// The open widget's own nodes: a component's carry `data-nested-node-id`, so its use is what's picked and dragged.
const nodeIdOf = (target: EventTarget | null) =>
  target instanceof Element ? target.closest('[data-node-id]')?.getAttribute('data-node-id') : undefined

useDraggables(
  () => (selecting.value ? studio.canvas : undefined),
  '[data-node-id]',
  (element) => {
    const id = element.getAttribute('data-node-id')
    return id && id !== studio.selected?.root.id && element.closest('[data-widget]')?.getAttribute('data-widget') === studio.selectedId
      ? { node: id }
      : undefined
  },
)
const dragging = useDragging((item) => (typeof item.node === 'string' ? item.node : undefined))

const hoverCss = computed(() =>
  selecting.value && studio.hovered && studio.hovered !== studio.node
    ? `[data-node-id="${CSS.escape(studio.hovered)}"] { outline: 1.5px solid color-mix(in oklab, var(--editor-primary) 70%, transparent); outline-offset: 0; }`
    : '',
)
const css = computed(() =>
  [
    selecting.value && '[data-widget] [data-node-id] { user-select: none; -webkit-user-select: none; }',
    hoverCss.value,
    dragging.value && `[data-node-id="${CSS.escape(dragging.value)}"] { opacity: 0.35; }`,
  ]
    .filter(Boolean)
    .join('\n'),
)

const ai = computed(() => studio.service('ai') as AiService | undefined)
const copy = useCopy()
const asItems = (groups: BaseMenuItem[][]): ContextMenuItem[][] =>
  groups.map((group) =>
    group.map(({ label, icon, kbds, color, disabled, onSelect }) => ({
      label: label ?? '',
      icon,
      kbds,
      color,
      disabled,
      onSelect: () => onSelect?.(new Event('select')),
    })),
  )

// What can be done with what's selected: asking the AI only when a plugin provides it.
const contextItems = computed((): ContextMenuItem[][] => {
  const id = node.value?.id
  if (!id) return []
  const [edits = [], removal = []] = menu.value
  return [
    ...(ai.value ? [[{ label: 'Ask the AI about this…', icon: 'i-lucide-sparkles', onSelect: () => ai.value?.ask(`#${id}: `) }]] : []),
    ...asItems([edits]),
    [
      { label: 'Copy as JSON', icon: 'i-lucide-clipboard', onSelect: () => void copy(JSON.stringify(node.value, null, 2), `Copied #${id} as JSON`) },
      { label: 'Show in the JSON', icon: 'i-lucide-braces', onSelect: () => void studio.showInJson(id) },
    ],
    ...asItems([removal]),
  ]
})

// A right-click (or a finger held) picks what's under it first.
function pickClicked(event: MouseEvent | PointerEvent) {
  const id = selecting.value ? nodeIdOf(event.target) : undefined
  if (id) studio.selectNode(id)
  return !!id
}

const nodeSelected = () => selecting.value && !!studio.node
useShortcuts([
  { keys: ['meta', 'd'], run: duplicate, when: nodeSelected },
  { keys: ['meta', 'arrowup'], run: () => move(-1), when: nodeSelected },
  { keys: ['meta', 'arrowdown'], run: () => move(1), when: nodeSelected },
  { keys: ['delete'], also: [['backspace']], run: removeOrHide, when: nodeSelected },
  { keys: ['escape'], run: () => studio.selectNode(undefined), when: nodeSelected },
])
</script>

<template>
  <component :is="'style'" v-if="css">{{ css }}</component>
  <ContextMenu :target="() => studio.canvas" :items="contextItems" :when="pickClicked" />
</template>
