import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "What can be put on a canvas, by group, a tile each: `groups` of `{ label, hint?, items }`, each item `{ label, icon?, description?, keywords?, key?, drag? }`. A click (or Enter, or Space) on one is `insert(item)`; one with `drag` can be dragged out too (`@curlytail/pegboard/drag`, carrying `drag` for a drop zone to take), a finger holding it first. A search over them, Enter inserting the first found. Its `#icon` slot (`{ item }`) draws a preview in place of an item's icon. While it's `unavailable`, it says why instead.",
  props: {
    groups: 'What can be inserted: `{ label, hint?, items }`, each item `{ label, icon?, description?, keywords?, key?, drag? }`.',
    note: 'A line at the top, saying what a click and a drag do.',
    unavailable: 'Why nothing can be inserted now, shown in place of the groups.',
    searchable: 'Shows a search over the items, by label and keywords.',
    searchPlaceholder: "What the search says before anything's typed; the `search` label otherwise.",
    ui: 'Classes for its parts: `root`, `unavailable`, `search`, `note`, `group`, `groupLabel`, `groupHint`, `items`, `item`, `itemIcon`, `itemLabel`, `empty`.',
  },
  usage: `<script setup lang="ts">
import { InsertPanel, type InsertGroup, type InsertItem } from '@curlytail/pegboard/drag'

const groups: InsertGroup[] = [
  {
    label: 'Layout',
    items: [
      { label: 'Box', icon: 'i-lucide-square', keywords: ['frame', 'stack'] },
      { label: 'Sidebar', icon: 'i-lucide-panel-left' },
    ],
  },
  { label: 'Content', items: [{ label: 'Image', icon: 'i-lucide-images' }] },
]
const insert = (item: InsertItem) => console.log('Inserting', item.label)
</script>

<template>
  <InsertPanel :groups="groups" @insert="insert" />
</template>`,
}
