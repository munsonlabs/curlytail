import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A number that matters, named, with how it changed: green when that’s good, red when it isn’t, an arrow either way, and a sentence a screen reader says (“Up 12%, better”). A chart can sit under it, or beside it.',
  props: {
    label: 'What the number is.',
    value: 'The number, as it’s written (`12,480`, `£3.2k`).',
    change:
      "How it changed: `{ value: '12%', direction: 'up' | 'down' | 'flat', good?: 'up' | 'down' }`. A change the way `good` says (up, unless it’s set) is green; the other way red; flat grey.",
    comparison: 'What the change is against, beside it: “vs last week”.',
    icon: 'An icon at the end of its label.',
    chart: 'Where its chart slot sits: `below` its number, or `side`, beside the number and its change, `--stat-tile-chart-width` wide.',
    changeStyle: '`badge`: the change in a soft badge of its colour (its 10% tint, the words at 4.5:1 on it). `text`: coloured words alone.',
    variant:
      '`outline`: the surface, with a hairline round it. `subtle`: a step off the surface. `plain`: neither, for a tile inside a card. Unset, it’s what’s round it gives, as a `Card`’s is, else `outline`.',
    ui: 'Classes for its parts: `root`, `header`, `label`, `icon`, `value`, `change`, `changeIcon`, `comparison`, `chart`.',
  },
  slots: { value: 'In place of its value.', chart: 'Under it, or beside it (`chart`): a sparkline of how it got here.' },
  cssVariables: {
    '--stat-tile-padding': 'The space inside it.',
    '--stat-tile-radius': 'Its corners.',
    '--stat-tile-value-size': 'How big its number is: `--editor-heading-font-size`.',
    '--stat-tile-chart-width': 'How wide a chart beside it is: `5.5rem`.',
  },
  howItWorks: [
    'The change is drawn as an arrow and its value, hidden from a screen reader, which says the sentence instead: `statTileChange`, with `statTileBetter` or `statTileWorse` round it.',
    'Its chart slot is coloured blue (`currentColor`), for a chart drawn in it to take.',
    'A row of them is a `StatGrid`: as many columns as fit at `min` wide (11rem), one on a phone; `joined`, in one panel, a hairline between them.',
  ],
  usage: `<script setup lang="ts">
import { Sparkline, StatTile } from '@munsonlabs/pegboard'
</script>

<template>
  <StatTile label="Readers" value="12,480" :change="{ value: '12%', direction: 'up' }" comparison="vs last week">
    <template #chart><Sparkline :values="[8, 9, 7, 10, 12, 11, 14]" variant="area" /></template>
  </StatTile>
</template>`,
}
