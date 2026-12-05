import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A toolbar drawn as `EditorPill` is, that’s one stop for Tab: Reka UI’s toolbar, the arrows moving between its `EditorToolbarButton`s and `EditorToolbarToggles`, with `EditorToolbarSeparator`s between groups.',
  props: {
    label: 'Names the toolbar for a screen reader.',
    orientation: 'A row, or a column down a side.',
    loop: 'The arrows go round from the last button to the first.',
    float: 'The deeper shadow, for one floating over the rest.',
  },
  slots: { default: 'Its buttons, toggles and separators.' },
  howItWorks: [
    'Tab reaches the toolbar once, at the button last used; the arrows (← → in a row, ↑ ↓ in a column), Home and End move between its buttons and toggles, skipping disabled ones: Reka UI’s roving focus.',
    'Its buttons are `BaseButton`s, drawn at the pill’s scale (28px in a 36px bar) by the properties the stylesheet’s `.editor-pill` sets; each one’s tip opens below a row, beside a column.',
  ],
  tryIt: 'Tab into the toolbar, then use the arrows; pick a tool, and turn Bold and Italic on and off with Space.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { EditorToolbar, EditorToolbarButton, EditorToolbarSeparator, EditorToolbarToggles } from '@munsonlabs/pegboard'

const tool = ref('frame')
const tools = [
  { value: 'frame', label: 'Frame', icon: 'i-lucide-square' },
  { value: 'image', label: 'Image', icon: 'i-lucide-images' },
]
</script>

<template>
  <EditorToolbar label="Editing">
    <EditorToolbarToggles v-model="tool" :items="tools" label="Tools" />
    <EditorToolbarSeparator />
    <EditorToolbarButton label="Undo" icon="i-lucide-undo-2" :kbds="['meta', 'z']" />
  </EditorToolbar>
</template>`,
}
