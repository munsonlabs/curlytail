import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A color as a field shows it, its swatch and its value, opening `ColorSwatch`'s picker (a sheet on a phone): a shadow's color, a gradient stop's. `update:modelValue(value, options)` as it's picked, a drag's moves after its first with `{ record: false }`, so a drag is one undo step.",
  props: {
    modelValue: "The color (`v-model`): a color itself, or a value such as a theme's token.",
    swatches: "The named colors to offer first, values such as a theme's tokens.",
    colorOf: 'Turns a value into a color to draw: a token into its color, say.',
    textOf: "What a value says in the field: a token's name rather than `var(--w-surface)`, say; the value itself otherwise.",
    label: 'Names the field for a screen reader, and the sheet it opens on a phone (the `color` label otherwise).',
    placeholder: "What's shown when there's no color: what CSS uses then.",
    ui: 'Classes for its parts: `root` the field, `swatch` its color, `text` its value.',
  },
  events: { 'update:modelValue': 'The color picked, and `{ record: false }` for a drag’s moves after its first.' },
  cssVariables: {
    '--color-field-height': 'Its height.',
    '--color-field-radius': 'Its corners.',
    '--color-field-font-size': 'Its text’s size.',
    '--color-field-background': 'Its background.',
    '--color-field-hover-background': 'Its background while it’s hovered.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { ColorField } from '@curlytail/pegboard'

const color = ref('#2563eb')
</script>

<template>
  <ColorField v-model="color" :swatches="['#2563eb', '#14b8a6', '#f59e0b']" label="Fill" />
</template>`,
}
