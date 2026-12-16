import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Amounts by category as bars from a baseline at zero, up (`vertical`) or across (`horizontal`), on an axis of round numbers (`niceTicks`), whole ones when every value is. One series (`items` of `{ label, value }`), or several (`series` of `{ key, label }`, each item with a value under each key), side by side (`grouped`) or one on another (`stacked`), with a legend under them. As wide as its box, `--bar-chart-height` tall.',
  props: {
    label: 'What it shows, for a screen reader and its table’s caption: `Visits by day`.',
    items: 'The categories, each `{ label, value }`, or with a value under each series’ `key`. A value left out is nothing.',
    series: 'Several series, each `{ key, label, color? }`, `color` one of the six chart colours (1 to 6), by its place unless said. Six at most.',
    orientation: '`vertical` for columns, `horizontal` for bars across, the categories down the side.',
    layout: 'Several series `grouped` side by side, or `stacked` one on another.',
    format: 'How a value is written, on the axis, in the tooltip and the table: in full under 10,000, compact (12K) from there, unless said.',
    formatLabel: 'How a category that’s a number is written.',
    gridlines: 'Hairlines across at each tick.',
    tone: '`solid`: each bar in its series’ colour. `soft`: a tint of it, with a solid strip on its data end, and only the highlighted category (and the one pointed at) solid, for a quieter page.',
    highlight: 'Which category a `soft` chart draws solid: its index, `max` (the largest, unless said) or `none`.',
    summary: 'What a screen reader says it is, instead of the `chartBarSummary` label filled in.',
    loading: 'Shows a shape where the bars will be, and says it’s loading.',
    empty: 'What it says with no items: the `chartEmpty` label unless said.',
    ui: 'Classes for its parts: `root`, `plot` (the bars, focusable), `legend`, `empty`.',
  },
  cssVariables: {
    '--bar-chart-height': 'How tall it is, its legend included: `15rem`.',
    '--bar-chart-soft-tint': 'How much of its colour a `soft` bar is: `22%`.',
  },
  howItWorks: [
    'Plain SVG, drawn to its box’s size as soon as it’s mounted and again as that changes (`useBoxSize`), its ticks round numbers from zero past the largest value, its bars at most 24px thick with a 4px corner on their data end and square on the baseline.',
    'Pointing at a category, or focusing the chart and pressing the arrows (Home and End for the ends, Escape to put it away), washes its band and shows every series’ value there in a tooltip, said aloud too.',
    'It’s an image to a screen reader, named by a summary (its label, how many categories, the least and greatest values), with a table of every value hidden beside it.',
    'Soft, a bar’s tint alone would read under 3:1 on the surface, so the solid strip along its data end marks its value against the surface beyond it, at the 3:1 every series colour has there (`test/styles/contrast.spec.ts`).',
    'Its series take `--editor-chart-1` to `-6` in order, never cycled, and a series keeps its colour (`color`) when others are filtered out.',
  ],
  tryIt: 'Point along the bars, or Tab to a chart and arrow through it.',
  usage: `<script setup lang="ts">
import { BarChart, type ChartItem } from '@curlytail/pegboard'

const visits: ChartItem[] = [
  { label: 'Mon', value: 1240 },
  { label: 'Tue', value: 1580 },
  { label: 'Wed', value: 1720 },
]
</script>

<template>
  <BarChart label="Visits by day" :items="visits" style="height: 16rem" />
</template>`,
}
