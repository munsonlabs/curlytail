import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A font family picked from `fonts` (names, or `{ name, stack }`), each shown in itself: a button showing the one picked, opening a list searched as you type (↑ ↓ and Enter). `v-model` is the picked font's stack (its name, for a name alone); a value not in `fonts` is shown as it is. On a phone, the list comes up in a sheet instead.",
  props: {
    fonts: "The fonts to pick from: names (`Inter`), or `{ name, stack }` (`{ name: 'System', stack: 'system-ui, sans-serif' }`).",
    label: 'Names the button for a screen reader, and the sheet it opens on a phone; the `fontPicker` label otherwise.',
    placeholder: "What the button says when nothing's picked; the `fontPickerPlaceholder` label otherwise.",
    ui: 'Classes for its parts: `root` the button, `name`, `trailingIcon`, `content` around the list in its popover, `list`, `search`, `items`, `item`, `itemLabel`, `itemCheck`, `empty`.',
  },
  models: { modelValue: "The font picked: one of `fonts`' stacks (or names)." },
  cssVariables: {
    '--font-picker-height': 'The button’s height.',
    '--font-picker-radius': 'Its corners.',
    '--font-picker-background': 'Its background.',
    '--font-picker-hover-background': 'Its background while it’s hovered.',
    '--font-picker-content-width': 'How wide its popover is.',
  },
  tryIt: 'Open the picker and type to search, then ↑ ↓ and Enter.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { FontPicker } from '@munsonlabs/pegboard'

const font = ref('system-ui, sans-serif')
const fonts = [{ name: 'System', stack: 'system-ui, sans-serif' }, 'Georgia', 'Courier New']
</script>

<template>
  <FontPicker v-model="font" :fonts="fonts" label="Font" />
</template>`,
}
