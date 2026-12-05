import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'Terms and what each is (Owner, Created, Status), as a `<dl>`: a label beside each value, or above it in columns.',
  props: {
    items: 'The pairs, each a `label` and its `value`.',
    orientation: '`horizontal`: a row each, the label beside its value. `vertical`: each label above its value, in as many columns as fit.',
    ui: 'Classes for its parts: `root` (the `<dl>`), `item`, `label` (each `<dt>`), `value` (each `<dd>`).',
  },
  slots: { value: 'In place of a value, for one that isn’t words (a badge, a link): `{ item, index }`.' },
  cssVariables: {
    '--description-list-label-width': 'How wide the labels are, laid out horizontally.',
    '--description-list-min': 'The narrowest a column is, laid out vertically.',
  },
  usage: `<script setup lang="ts">
import { DescriptionList } from '@munsonlabs/pegboard'

const details = [
  { label: 'Owner', value: 'Newsroom' },
  { label: 'Readers', value: '12,480' },
]
</script>

<template>
  <DescriptionList :items="details" />
</template>`,
}
