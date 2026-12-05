import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A gradient as design tools edit one: linear or radial, a linear one's angle, a radial one's shape, and its stops on a bar (dragged along it, a click on it adding one, ← → and Delete on a handle) and listed below, each a colour (a `ColourSwatch` offering `swatches`) and a position. `v-model` is the CSS (`linear-gradient(90deg, …)`); nothing yet starts it from black to white. `update:modelValue(css, options)` comes with `{ record: false }` for a drag's later moves, so a drag is one undo step. A gradient it can't read is shown, with a button to start again.",
  props: {
    modelValue: 'The gradient, as CSS (`v-model`): `linear-gradient(90deg, #000 0%, #fff 100%)` or `radial-gradient(circle, …)`.',
    swatches: "The named colours each stop's swatch offers first, values such as a theme's tokens.",
    colourOf: "Turns a colour's value into one to draw: a token into its colour, say.",
    ui: 'Classes for its parts: `root` around it, `preview` the gradient drawn small, `stops` the list of stops, `stop` each, `problem` what it says of a gradient it can’t read.',
  },
  events: { 'update:modelValue': 'The gradient, and `{ record: false }` for a drag’s moves after its first.' },
  tryIt: 'Drag a stop along the bar, click the bar to add one, or focus a stop and press ← →, or Delete.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { GradientEditor } from '@munsonlabs/pegboard'

const gradient = ref('linear-gradient(135deg, #2563eb 0%, #14b8a6 100%)')
</script>

<template>
  <GradientEditor v-model="gradient" :swatches="['#2563eb', '#14b8a6', '#f59e0b']" />
</template>`,
}
