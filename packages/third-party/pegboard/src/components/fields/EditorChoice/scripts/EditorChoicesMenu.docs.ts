import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "Several choices in one menu, a group each, for a toolbar with room for one button: `groups` are `{ items, value, choose(value) }` (items as `EditorChoice`'s). The button shows `icon` and `text` (what's chosen, in short); `label` names it for a tooltip and a screen reader.",
  props: {
    groups: "The menu's groups, each `{ items, value, choose(value) }`, with items as `EditorChoice`'s.",
    label: 'Names the button, for its tooltip and a screen reader.',
    icon: "The button's icon.",
    text: "Words beside the icon: what's chosen, in short.",
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { EditorChoicesMenu, EditorPill, type ChoiceValue } from '@munsonlabs/pegboard'

const scheme = ref<ChoiceValue>('light')
const width = ref<ChoiceValue>('wide')
const schemes = [
  { value: 'light', label: 'Light', icon: 'i-lucide-sun' },
  { value: 'dark', label: 'Dark', icon: 'i-lucide-moon' },
]
const widths = [
  { value: 'narrow', label: 'Narrow', icon: 'i-lucide-smartphone' },
  { value: 'wide', label: 'Wide', icon: 'i-lucide-tablet' },
]
</script>

<template>
  <EditorPill>
    <EditorChoicesMenu
      label="Preview"
      icon="i-lucide-sliders-horizontal"
      :groups="[
        { items: schemes, value: scheme, choose: (next) => (scheme = next) },
        { items: widths, value: width, choose: (next) => (width = next) },
      ]"
    />
  </EditorPill>
</template>`,
}
