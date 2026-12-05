import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'A row of `StatTile`s, as many across as fit, wrapping onto more rows as the page narrows.',
  props: {
    min: 'The narrowest a tile is before the row wraps: `11rem` unless this says otherwise.',
    variant:
      '`separate`: each tile its own surface, a gap between. `joined`: the tiles in one panel (outlined, or subtle in a floating dashboard’s panel, as a card is), plain, a hairline between each and the next across and down, however the row wraps.',
  },
  slots: { default: 'The tiles.' },
  cssVariables: {
    '--stat-grid-min': 'The same as `min`.',
    '--stat-grid-gap': 'The space between the tiles, apart.',
    '--stat-grid-padding': 'The space inside each tile, joined: `1rem 1.25rem`.',
  },
  usage: `<script setup lang="ts">
import { StatGrid, StatTile } from '@munsonlabs/pegboard'
</script>

<template>
  <StatGrid min="12rem">
    <StatTile label="Readers" value="12,480" :change="{ value: '12%', direction: 'up' }" />
    <StatTile label="Subscribers" value="3,204" :change="{ value: '3%', direction: 'down' }" />
    <StatTile label="Stories" value="86" />
  </StatGrid>
</template>`,
}
