<script setup lang="ts">
import { ref } from 'vue'
import { BaseIcon, EditorPanelHead, EditorSurface } from '@munsonlabs/pegboard'
import { DragHandle, DropIndicator, indicatorFor, useDraggables, useDropTarget, type DropPosition } from '@munsonlabs/pegboard/drag'
import { SpecimenRow } from '../../../app/specimens'

const rows = ref(['Headline', 'Image', 'Summary', 'Byline', 'Button'].map((label, index) => ({ id: String(index), label })))

function move(id: string, targetId: string, position: DropPosition) {
  if (id === targetId) return
  const list = rows.value.filter((row) => row.id !== id)
  const moving = rows.value.find((row) => row.id === id)
  if (!moving) return
  const at = list.findIndex((row) => row.id === targetId) + (position === 'after' ? 1 : 0)
  list.splice(at, 0, moving)
  rows.value = list
}

const list = ref<HTMLElement>()
useDraggables(list, '[data-id]', (row) => ({ id: row.dataset.id }))
const landing = useDropTarget(list, {
  accepts: (item) => !!item.id,
  find: ({ x, y }) => {
    const row = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-id]')
    if (!row) return
    const rect = row.getBoundingClientRect()
    const position: DropPosition = y < rect.top + rect.height / 2 ? 'before' : 'after'
    return { id: row.dataset.id!, position, indicator: indicatorFor(rect, position) }
  },
  drop: (where, { item }) => move(String(item.id), where.id, where.position),
})

const width = ref(18)
/** A width the card can be, in rem. */
const clamp = (rem: number) => Math.min(32, Math.max(12, rem))
let from = width.value
</script>

<template>
  <SpecimenRow label="Drag a row to reorder it, or the card’s right edge to resize it">
    <EditorSurface class="drag-card" :style="{ width: `${width}rem` }">
      <EditorPanelHead icon="i-lucide-list" label="Drag to reorder" />
      <ul ref="list" class="drag-list">
        <li v-for="row in rows" :key="row.id" :data-id="row.id" class="drag-row">
          <BaseIcon name="i-lucide-grip-vertical" class="drag-grip" />{{ row.label }}
        </li>
      </ul>
      <DragHandle
        class="drag-resize"
        axis="x"
        label="Resize"
        :step="1"
        :value="width"
        :min="12"
        :max="32"
        @start="from = width"
        @move="({ dx }) => (width = clamp(from + dx / 16))"
        @nudge="(step) => (width = clamp(width + step))"
      />
    </EditorSurface>
    <DropIndicator :at="landing?.indicator" fixed />
  </SpecimenRow>
</template>

<style scoped>
.drag-card {
  position: relative;
}
.drag-list {
  list-style: none;
  margin: 0;
  padding: 0.5rem;
  display: grid;
  gap: 0.25rem;
}
.drag-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.625rem;
  border-radius: var(--editor-radius-control);
  background: var(--editor-field);
  font-size: 0.875rem;
  cursor: grab;
}
.drag-grip {
  color: var(--editor-text-dimmed);
}
.drag-resize {
  position: absolute;
  top: 0;
  right: -0.25rem;
  bottom: 0;
}
</style>
