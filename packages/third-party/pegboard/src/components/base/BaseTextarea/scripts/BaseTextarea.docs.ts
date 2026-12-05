import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A field of several lines that can grow with what’s typed. `class` and `style` go on the box around it; any other attribute or listener on the `<textarea>` itself.',
  props: {
    placeholder: 'What it says while it’s empty.',
    rows: 'How many lines it shows, at least.',
    maxrows: 'How many lines it grows to before it scrolls; none is no limit.',
    autoresize: 'Grows with what’s typed, and can’t be resized by hand.',
    color: 'The ring it has while it’s focused: `error` for what’s wrong in it.',
    size: 'How big its text is.',
    variant: '`outline` ringed, `soft` filled, `subtle` both, `ghost` filled when hovered, `none` bare.',
    disabled: 'Can’t be typed in.',
    autofocus: 'Focused once it’s drawn.',
    ui: 'Classes for its parts: `root` around it, `base` the `<textarea>`.',
  },
  cssVariables: {
    '--base-textarea-min-height': 'The `<textarea>`’s least height.',
    '--base-textarea-font-size': 'Its text’s size, on any screen.',
    '--base-textarea-radius': 'Its corners.',
    '--base-textarea-soft-background': 'A `soft` one’s background, focused or not.',
    '--base-textarea-soft-hover-background': 'A `soft` one’s background while it’s hovered.',
  },
  models: { modelValue: 'What’s typed.' },
  howItWorks: ['Its `el` is the `<textarea>`, and its `focus()` focuses it.'],
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseTextarea } from '@munsonlabs/pegboard'

const note = ref('')
</script>

<template>
  <BaseTextarea v-model="note" autoresize :rows="2" :maxrows="6" placeholder="Write a note" aria-label="Note" />
</template>`,
}
