import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A row of items, one chosen: a setting, not a selection, so the chosen one is raised rather than blue. `items` are `{ value, label, icon?, dot? }` (a dot: it has something set); `label` names the group for a screen reader.',
  props: {
    items: 'The items, each `{ value, label, icon?, dot? }`; a dot says it has something set.',
    label: 'Names the group for a screen reader.',
    size: '`sm`, 28px, as a setting in a panel is (the default); `md`, 32px, beside a page’s heading (`SectionPill`’s control).',
    disabled: 'Stops any item being picked.',
    fill: 'Stretches it across its room, the items narrowing to share it; otherwise it’s as wide as its row makes it, and never narrower than its items.',
    iconsOnly:
      'Draws each item as its icon alone, its label said to a screen reader and shown as a tooltip: for a row with little room, a panel’s head say.',
    ui: 'Classes for its parts: `root` the row, `item` each button, `itemIcon` and `itemDot` in it.',
  },
  models: { modelValue: 'The chosen item’s value.' },
  cssVariables: {
    '--editor-segmented-height': 'Each item’s height.',
    '--editor-segmented-radius': 'The row’s corners.',
    '--editor-segmented-background': 'The row’s background, behind the items.',
  },
  tryIt: 'Pick a size or an alignment.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { EditorSegmented } from '@curlytail/pegboard'

const size = ref('md')
const sizes = [
  { value: 'sm', label: 'S' },
  { value: 'md', label: 'M' },
  { value: 'lg', label: 'L' },
]
</script>

<template>
  <EditorSegmented v-model="size" :items="sizes" label="Size" />
</template>`,
}
