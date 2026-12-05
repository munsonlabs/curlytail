import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A box's spacing, as design tools draw it: margin around padding around the element, each side its own field, suggesting `items` (a theme's space tokens). Its `v-model` is a style (shorthands and longhands alike); a side changed gives the style with that side's whole shorthand set and its longhands `undefined`, folded into it.",
  props: {
    items: "What each side's field suggests, a theme's space tokens say.",
    nameOf: 'How a value is written in its field: a token such as `var(--sm)` shows as `sm`.',
    ui: 'Classes for its parts: `root` the margin, `inner` the padding inside it, `label` each one’s name, `input` each side’s field, `content` the element in the middle.',
  },
  models: {
    modelValue: 'The style it reads the margin and padding from, and gives back changed: `{ padding: …, "padding-top": undefined }`.',
  },
  tryIt: 'Change a side’s margin or padding.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BoxSides, type CssStyle } from '@munsonlabs/pegboard'

const style = ref<CssStyle>({ 'padding-top': '1rem', 'padding-left': '1rem' })
</script>

<template>
  <BoxSides v-model="style" :items="['0', '0.5rem', '1rem', '2rem']" />
</template>`,
}
