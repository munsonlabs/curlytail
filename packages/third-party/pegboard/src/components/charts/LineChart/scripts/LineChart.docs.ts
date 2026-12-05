import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A change along categories (`label`s that are names, evenly spaced) or numbers (every `label` a number, spaced by value, with ticks of their own), as a 1.5px line for each series, and an area under each with `area`. A value left out is a gap. Several series get a legend. As wide as its box, `--line-chart-height` tall.',
  props: {
    label: 'What it shows, for a screen reader and its table’s caption: `Readers by week`.',
    items: 'The points along it, each `{ label, value }`, or with a value under each series’ `key`.',
    series: 'Several series, each `{ key, label, color? }`, `color` one of the six chart colours (1 to 6), by its place unless said. Six at most.',
    area: 'Washes the area under each line in its colour, fading out towards zero.',
    format: 'How a value is written, on the axis, in the tooltip and the table: in full under 10,000, compact (12K) from there, unless said.',
    formatLabel: 'How a label that’s a number is written, along the axis and in the tooltip.',
    gridlines: 'Hairlines across at each tick.',
    summary: 'What a screen reader says it is, instead of the `chartLineSummary` label filled in.',
    loading: 'Shows a shape where the lines will be, and says it’s loading.',
    empty: 'What it says with no items: the `chartEmpty` label unless said.',
    ui: 'Classes for its parts: `root`, `plot` (the lines, focusable), `legend`, `empty`.',
  },
  cssVariables: {
    '--line-chart-height': 'How tall it is, its legend included: `15rem`.',
    '--line-chart-stroke-width': 'How thick each line is: `1.5`.',
    '--line-chart-area-opacity': 'How strong an area’s wash is under its line, before it fades: `0.14`.',
  },
  howItWorks: [
    'Plain SVG, drawn to its box’s size as that changes, the values’ axis round numbers (`niceTicks`), whole ones when every value is; a point with a gap either side is drawn as a dot.',
    'A crosshair snaps to the point nearest the pointer, or moves with the arrows once the chart is focused (Home and End for the ends, Escape to put it away), and the tooltip lists every series there, said aloud too.',
    'It’s an image to a screen reader, named by a summary, with a table of every value hidden beside it.',
  ],
  tryIt: 'Move along a chart, or Tab to it and arrow through the points.',
  usage: `<script setup lang="ts">
import { LineChart, type ChartItem, type ChartSeries } from '@munsonlabs/pegboard'

const devices: ChartSeries[] = [
  { key: 'phone', label: 'Phone' },
  { key: 'desktop', label: 'Desktop' },
]
const months: ChartItem[] = [
  { label: 'Jan', phone: 520, desktop: 410 },
  { label: 'Feb', phone: 580, desktop: 430 },
  { label: 'Mar', phone: 640, desktop: 400 },
]
</script>

<template>
  <LineChart label="Readers by device" :items="months" :series="devices" style="height: 16rem" />
</template>`,
}
