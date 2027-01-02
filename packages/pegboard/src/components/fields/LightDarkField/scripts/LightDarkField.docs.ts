import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A color for light and dark: one `ColorField`, a theme's color that follows the scheme by itself, or split into a pair, CSS's `light-dark(light, dark)`, each half picked on its own beside a sun and a moon. The sun-and-moon button splits it (both halves starting as it was, or as `start` with nothing set) and joins it again (its light half); × clears it. `update:modelValue(value, options)`, undefined once cleared.",
  props: {
    modelValue: 'The color (`v-model`): one value, a `light-dark()` pair, or undefined for none.',
    label: 'What it is, naming the field, each half (`Background in dark`) and its buttons for a screen reader.',
    swatches: "The named colors to offer first, values such as a theme's tokens.",
    colorOf: 'Turns a value into a color to draw: a token into its color, say.',
    textOf: "What a value says in its field: a token's name rather than `var(--w-surface)`, say.",
    placeholder: "What's shown with nothing set.",
    start: 'What a split starts from with nothing set.',
    ui: 'Classes for its parts: `root`, `values` the field or the pair, `half` each of the pair, `mode` its sun or moon.',
  },
  events: { 'update:modelValue': 'The color, a pair or undefined, and `{ record: false }` for a drag’s moves after its first.' },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { LightDarkField } from '@curlytail/pegboard'

const background = ref<string>()
</script>

<template>
  <LightDarkField v-model="background" label="Background" :swatches="['#ffffff', '#f4f4f5', '#18181b']" start="#ffffff" />
</template>`,
}
