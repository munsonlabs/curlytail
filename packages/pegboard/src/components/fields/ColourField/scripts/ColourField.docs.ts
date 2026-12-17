import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A colour as a field shows it, its swatch and its value, opening `ColourSwatch`'s picker (a sheet on a phone): a shadow's colour, a gradient stop's. `update:modelValue(value, options)` as it's picked, a drag's moves after its first with `{ record: false }`, so a drag is one undo step.",
  props: {
    modelValue: "The colour (`v-model`): a colour itself, or a value such as a theme's token.",
    swatches: "The named colours to offer first, values such as a theme's tokens.",
    colourOf: 'Turns a value into a colour to draw: a token into its colour, say.',
    textOf: "What a value says in the field: a token's name rather than `var(--w-surface)`, say; the value itself otherwise.",
    label: 'Names the field for a screen reader, and the sheet it opens on a phone (the `colour` label otherwise).',
    placeholder: "What's shown when there's no colour: what CSS uses then.",
    ui: 'Classes for its parts: `root` the field, `swatch` its colour, `text` its value.',
  },
  events: { 'update:modelValue': 'The colour picked, and `{ record: false }` for a drag’s moves after its first.' },
  cssVariables: {
    '--colour-field-height': 'Its height.',
    '--colour-field-radius': 'Its corners.',
    '--colour-field-font-size': 'Its text’s size.',
    '--colour-field-background': 'Its background.',
    '--colour-field-hover-background': 'Its background while it’s hovered.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { ColourField } from '@curlytail/pegboard'

const colour = ref('#2563eb')
</script>

<template>
  <ColourField v-model="colour" :swatches="['#2563eb', '#14b8a6', '#f59e0b']" label="Fill" />
</template>`,
}
