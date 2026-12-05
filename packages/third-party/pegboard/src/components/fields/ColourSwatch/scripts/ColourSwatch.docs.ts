import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A colour's swatch, opening the picker: the named colours that fit (`swatches`, values such as a theme's tokens, each shown as `colourOf(value)`), the ones picked lately, and any colour. `update:modelValue(value, options)` as it's picked, a drag's moves after its first with `{ record: false }`, so a drag is one undo step. On a phone, the picker comes up in a sheet instead.",
  props: {
    modelValue: "The colour picked (`v-model`): a colour itself, or a value such as a theme's token.",
    swatches: "The named colours to offer first, values such as a theme's tokens.",
    colourOf: 'Turns a value into a colour to draw: a token into its colour, say.',
    label: "Names the swatch's button for a screen reader (the `colourSwatch` label otherwise).",
    nameOf: "A swatch's name, given its value: a token's own (`var(--accent)` is `accent`), unless it says.",
    ui: 'A class for its `swatch`, the button drawn when its slot is left empty.',
  },
  events: { 'update:modelValue': 'The colour picked, and `{ record: false }` for a drag’s moves after its first.' },
  slots: { default: 'What opens the picker, in place of the swatch.' },
  cssVariables: {
    '--colour-swatch-size': 'The swatch’s width and height.',
  },
  tryIt: 'Open the swatch to pick a colour.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { ColourSwatch } from '@munsonlabs/pegboard'

const colour = ref('#2563eb')
</script>

<template>
  <ColourSwatch v-model="colour" :swatches="['#2563eb', '#14b8a6', '#f59e0b']" label="Fill" />
</template>`,
}
