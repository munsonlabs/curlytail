import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Toggles in an `EditorToolbar`: `single` for one chosen of several (a tool), `multiple` for each on or off (bold, italic). The pressed ones are drawn in ink; `v-model` is the value pressed, or the list of them.',
  props: {
    items: 'The toggles, each `{ value, label, icon?, tip?, kbds?, disabled? }`.',
    type: '`single`: one is always pressed; `multiple`: any of them, or none.',
    label: 'Names the group for a screen reader.',
    showLabels: 'Writes each label beside its icon.',
  },
  models: { modelValue: 'The pressed value (`single`), or the pressed values (`multiple`).' },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { EditorToolbar, EditorToolbarToggles } from '@munsonlabs/pegboard'

const previews = ref<string[]>(['phone'])
const items = [
  { value: 'phone', label: 'Phone', icon: 'i-lucide-smartphone' },
  { value: 'tablet', label: 'Tablet', icon: 'i-lucide-tablet' },
]
</script>

<template>
  <EditorToolbar label="Preview">
    <EditorToolbarToggles v-model="previews" :items="items" type="multiple" label="Preview on" />
  </EditorToolbar>
</template>`,
}
