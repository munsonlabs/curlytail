import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A number typed in, or stepped with − and + at its ends: Reka UI’s number field. `class` and `style` go on the box around it; any other attribute or listener on the `<input>` itself.',
  props: {
    placeholder: 'What it says while it’s empty.',
    min: 'The least it can be.',
    max: 'The most it can be.',
    step: 'How much − and +, and the arrows, change it.',
    orientation: '`horizontal`: − at its start and + at its end; `vertical`: both at its end, one above the other.',
    increment: 'Its + button.',
    decrement: 'Its − button.',
    color: 'Its buttons’ colour, and the ring it has while it’s focused.',
    size: 'How big it is; in a `BaseFormField`, the field’s unless it’s said.',
    variant: '`outline` ringed, `soft` filled, `subtle` both, `ghost` filled when hovered, `none` bare.',
    disabled: 'Can’t be changed.',
    ui: 'Classes for its parts: `root` around it, `base` the `<input>`, `increment`, `decrement`.',
  },
  cssVariables: {
    '--base-input-number-height': 'The `<input>`’s height; otherwise its line and its padding’s.',
    '--base-input-number-font-size': 'Its text’s size, on any screen.',
    '--base-input-number-radius': 'Its corners.',
    '--base-input-number-soft-background': 'A `soft` one’s background, focused or not.',
    '--base-input-number-soft-hover-background': 'A `soft` one’s background while it’s hovered.',
  },
  models: { modelValue: 'The number, or nothing while it’s empty.' },
  howItWorks: [
    'Typed in, it’s read when the field is left or Enter is pressed; ↑ and ↓ step it, Page Up and Page Down by ten steps: all Reka UI’s.',
    'In a `BaseFormField`, it takes the field’s id, and is described by its description and its error.',
    'Its `el` is the `<input>`, and its `focus()` focuses it.',
  ],
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseInputNumber } from '@munsonlabs/pegboard'

const columns = ref<number | null>(3)
</script>

<template>
  <BaseInputNumber v-model="columns" :min="1" :max="12" aria-label="Columns" />
</template>`,
}
