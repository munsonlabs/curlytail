import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A color's swatch, opening the picker: the named colors that fit (`swatches`, values such as a theme's tokens, each shown as `colorOf(value)`), the ones picked lately, and any color. `update:modelValue(value, options)` as it's picked, a drag's moves after its first with `{ record: false }`, so a drag is one undo step. On a phone, the picker comes up in a sheet instead.",
  props: {
    modelValue: "The color picked (`v-model`): a color itself, or a value such as a theme's token.",
    swatches: "The named colors to offer first, values such as a theme's tokens.",
    colorOf: 'Turns a value into a color to draw: a token into its color, say.',
    label: "Names the swatch's button for a screen reader (the `colorSwatch` label otherwise).",
    nameOf: "A swatch's name, given its value: a token's own (`var(--accent)` is `accent`), unless it says.",
    ui: 'A class for its `swatch`, the button drawn when its slot is left empty.',
  },
  events: { 'update:modelValue': 'The color picked, and `{ record: false }` for a drag’s moves after its first.' },
  slots: { default: 'What opens the picker, in place of the swatch.' },
  cssVariables: {
    '--color-swatch-size': 'The swatch’s width and height.',
  },
  tryIt: 'Open the swatch to pick a color.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { ColorSwatch } from '@curlytail/pegboard'

const color = ref('#2563eb')
</script>

<template>
  <ColorSwatch v-model="color" :swatches="['#2563eb', '#14b8a6', '#f59e0b']" label="Fill" />
</template>`,
}
