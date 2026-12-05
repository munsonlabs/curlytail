import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A `box-shadow` as design tools edit one: a layer each, its colour (a `ColourSwatch`, offering `swatches`), drop or inner, and its offsets, blur and spread as `NumberField`s in `units`; layers added and removed. `v-model` is the CSS (`none` for no layers), and `update:modelValue(css, options)` comes with `{ record: false }` for a drag's later moves, so a drag is one undo step. A shadow it can't read is shown, with a button to start again.",
  props: {
    modelValue: 'The shadow, as CSS (`v-model`): `0 4px 12px rgba(0, 0, 0, 0.15), inset 0 1px #fff`.',
    units: 'The units its lengths take, the first the one a bare number is in.',
    swatches: "The named colours each layer's swatch offers first, values such as a theme's tokens.",
    colourOf: "Turns a colour's value into one to draw: a token into its colour, say.",
    ui: 'Classes for its parts: `root` around it, `problem` what it says of a shadow it can’t read.',
  },
  events: { 'update:modelValue': 'The shadow, and `{ record: false }` for a drag’s moves after its first.' },
  tryIt: 'Drag Blur’s label, make a layer Inner, pick its colour, or add another.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { ShadowEditor } from '@munsonlabs/pegboard'

const shadow = ref('0px 4px 12px 0px rgba(0, 0, 0, 0.15)')
</script>

<template>
  <ShadowEditor v-model="shadow" :swatches="['#000000', '#2563eb', '#ffffff']" />
</template>`,
}
