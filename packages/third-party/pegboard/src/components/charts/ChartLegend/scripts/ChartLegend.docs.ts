import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'The names of a chart’s series, each beside its colour: what a bar or line chart of several series draws under its plot, and an app may draw on its own beside a chart of its own.',
  props: {
    items: 'The series, each `{ label, color }`, `color` one of the six chart colours (1 to 6).',
    mark: 'How each is keyed: `square` for bars and areas, `line` for lines.',
    label: 'What a screen reader calls the list: the `chartLegend` label unless said.',
    ui: 'Classes for its parts: `root` the list, `item` each entry, `key` its colour, `label` its name.',
  },
  usage: `<script setup lang="ts">
import { ChartLegend } from '@munsonlabs/pegboard'
</script>

<template>
  <ChartLegend :items="[{ label: 'Phone', color: 1 }, { label: 'Desktop', color: 2 }]" />
</template>`,
}
