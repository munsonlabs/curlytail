import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A theme's tokens, changed over the theme's own values: in groups, searched by name, and narrowed to those changed. Each is drawn with the field that fits its kind (a colour's swatch and picker, split into light and dark if it's asked to be; a size's `NumberField`; a font's suggested stacks; a shadow's or a gradient's editor), empty while it keeps the theme's value, which shows in its place, and reset with a click. `v-model` is the values changed, keyed by `keyOf(name)`; a drag's later moves come with `{ record: false }`, so a drag is one undo step.",
  props: {
    tokens: 'The tokens there are, in order: `{ name, kind?, description?, default?, group?, units?, fallback? }`.',
    base: "The theme's own values, each read as `keyOf(name)`, then `name`, then the token's `default`.",
    keyOf: "The key a token's value is kept under, in `modelValue` and `base`: its name as a CSS variable, say.",
    groups: "How tokens are grouped: `{ label, test(token) }`, each token in the first that takes it. By each one's own `group` when left out.",
    kindOf:
      'What kind of value a token is (`colour`, `size`, `font`, `shadow`, `gradient`, `text`), given it and its value. Its `kind`, else worked out from its name and value.',
    fonts: 'The font families a font token suggests (names, or `{ name, stack }`), each put before the stack it has now.',
    swatches: "The named colours a colour's picker offers first.",
    colourOf: 'Turns a value into a colour to draw; nothing for a `var(…)`, which has no colour of its own here.',
    lightDark: 'Whether a colour can be split into a light and a dark value, `light-dark(light, dark)`.',
    scope: "Whose tokens these are, after each field's name for a screen reader (`accent for every widget`).",
    ui: 'Classes for its parts: `root`, `toolbar` (the search and the changed filter), `search` (a `BaseInput`), `changed` (a `BaseButton`), `group`, `groupLabel`, `item` (each token’s row, `data-changed` when changed), `empty`.',
  },
  models: { modelValue: "The values changed, keyed by `keyOf(name)`: `{ accent: '#c2410c' }`. A token not in it keeps the theme's." },
  tryIt:
    'Pick accent from its swatch, split bg into light and dark with the moon, drag radius’s ↔, or edit the shadow. Find a token by name, or show only those changed.',
  usage: `<script setup lang="ts">
import { computed, ref } from 'vue'
import { TokensEditor, type Token, type TokenValues } from '@munsonlabs/pegboard'

const tokens: Token[] = [
  { name: '--accent', group: 'Colours' },
  { name: '--radius', group: 'Shape' },
]
const theme: TokenValues = { '--accent': '#2563eb', '--radius': '12px' }
const changed = ref<TokenValues>({})
const look = computed(() => ({ ...theme, ...changed.value }))
</script>

<template>
  <TokensEditor v-model="changed" :tokens="tokens" :base="theme" />
  <div :style="look">A card in the theme</div>
</template>`,
}
