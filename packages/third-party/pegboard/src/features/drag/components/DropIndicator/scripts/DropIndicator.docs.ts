import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "Where a drop lands: `indicatorFor`'s line or box, drawn over what's there and never in the way of the drag. `fixed` places it on the screen (a rect from `getBoundingClientRect`), otherwise in its positioned parent.",
  props: {
    at: "`{ kind: 'line' | 'box', top, left, width, height }`, or nothing to draw nothing.",
    fixed: 'Places it on the screen, for a rect from `getBoundingClientRect`; otherwise in its positioned parent.',
  },
  usage: `<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { DropIndicator, indicatorFor, useDraggables, useDropTarget } from '@munsonlabs/pegboard/drag'

const list = useTemplateRef<HTMLElement>('list')
useDraggables(list, '[data-id]', (row) => ({ id: row.dataset.id }))
const landing = useDropTarget(list, {
  accepts: (item) => !!item.id,
  find: ({ x, y }) => {
    const row = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-id]')
    if (!row) return
    return { id: row.dataset.id, indicator: indicatorFor(row.getBoundingClientRect(), 'after') }
  },
  drop: (where, { item }) => console.log('Dropped', item.id, 'after', where.id),
})
</script>

<template>
  <ul ref="list">
    <li data-id="a">Headline</li>
    <li data-id="b">Image</li>
  </ul>
  <DropIndicator :at="landing?.indicator" fixed />
</template>`,
}
