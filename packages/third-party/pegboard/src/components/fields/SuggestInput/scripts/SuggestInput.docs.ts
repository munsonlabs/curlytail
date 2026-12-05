import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A field that takes anything typed, suggesting what fits as you go (a theme's tokens, the paths in the data): the studio's own menu under it, in place of the browser's. ↑ and ↓ move through them, Enter or a click takes one, Esc closes them. `v-model` as it's typed; `change` once it's settled (Enter, a pick, or leaving it changed), as an `<input>`'s own `change`. Attributes and `BaseInput`'s props (`size`, `variant`, `placeholder`, `aria-label`) go to its `BaseInput`.",
  props: {
    items: "What it suggests, as strings, narrowed to those that fit what's typed.",
    swatch: 'Gives each suggestion a colour, drawn beside it; no swatches when left out.',
    ui: "Classes for its parts: `BaseInput`'s (`root`, `base`, …), and `content` the popover, `list`, `item` each suggestion, `itemSwatch`, `itemLabel`, `itemCheck`.",
  },
  models: { modelValue: "What's in the field, as it's typed." },
  events: { change: "What's in the field, once it's settled: Enter, a pick, or leaving it changed." },
  tryIt: 'Type anything, or pick a suggestion with the arrows and Enter.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { SuggestInput } from '@munsonlabs/pegboard'

const font = ref('Inter')
</script>

<template>
  <SuggestInput v-model="font" :items="['Inter', 'Outfit', 'Fraunces']" aria-label="Font" />
</template>`,
}
