import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A toolbar's tools, one chosen, as a design tool's: `items` of `{ value, label, icon, key?, hint? }`, each picked by a click or by its `key` alone (V, H), not while typing. `v-model` is the one chosen.",
  props: {
    items: 'The tools, each `{ value, label, icon, key?, hint?, attrs? }`: `key` picks it, `hint` is its tooltip, `attrs` go on its button.',
  },
  howItWorks: [
    'Each tool is a button that sets the `v-model` to its value; the chosen one is drawn solid.',
    'Each tool with a `key` becomes a shortcut through `useShortcuts`, so V and H work anywhere on the page, but not while typing.',
  ],
  tryIt: 'Click a tool, or press V or H.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { EditorPill, ToolToggle } from '@munsonlabs/pegboard'

const tool = ref('frame')
const tools = [
  { value: 'frame', label: 'Frame', key: 'f', icon: 'i-lucide-square' },
  { value: 'image', label: 'Image', key: 'i', icon: 'i-lucide-images' },
]
</script>

<template>
  <EditorPill>
    <ToolToggle v-model="tool" :items="tools" />
  </EditorPill>
</template>`,
}
