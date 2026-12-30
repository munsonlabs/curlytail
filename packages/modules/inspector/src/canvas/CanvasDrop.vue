<script setup lang="ts">
import { DropIndicator, indicatorFor, useAutoScroll, useDropTarget } from '@curlytail/pegboard/drag'
import type { DropAt, DropIndicatorShape } from '@curlytail/pegboard/drag'
import { dropEffect, dropItem, itemPosition } from '../model/drop'
import { useEditing } from '../editing/useEditing'
import type { DraggedItem, DropPosition } from '../types'

interface Landing {
  to: string
  position: DropPosition
  indicator: DropIndicatorShape
}

const { editor, kit, fieldHints, applyAndSelect } = useEditing()

// A node of the open widget's, not of one drawn inside it.
function nodeAt(x: number, y: number): HTMLElement | undefined {
  const element = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-node-id]')
  if (!element || !editor.canvas?.contains(element)) return undefined
  return element.closest('[data-widget]')?.getAttribute('data-widget') === editor.selectedId ? element : undefined
}

function landing({ item, x, y }: DropAt): Landing | undefined {
  const element = nodeAt(x, y)
  const to = element?.getAttribute('data-node-id')
  if (!element || !to || !editor.selected) return undefined
  const rect = element.getBoundingClientRect()
  const position = itemPosition(kit.value, editor.selected, editor.pinned, item as DraggedItem, to, (y - rect.top) / rect.height)
  return position && { to, position, indicator: indicatorFor(rect, position) }
}

const canvas = () => editor.canvas
useAutoScroll(canvas)
const target = useDropTarget<Landing>(canvas, {
  accepts: (item) => !!(item.node || item.block),
  effect: (item) => dropEffect(item as DraggedItem),
  find: landing,
  drop: ({ to, position }, { item }) =>
    editor.selected &&
    applyAndSelect(dropItem(kit.value, editor.selected, editor.pinned, item as DraggedItem, to, position, undefined, fieldHints())),
})
</script>

<template>
  <DropIndicator :at="target?.indicator" fixed />
</template>
