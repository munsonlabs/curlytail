import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A trend as a line and nothing else, no axes: as wide and tall as its box (`--sparkline-width`, `--sparkline-height`), to sit in a stat tile’s `chart` or a table’s row. Its lowest value at the bottom, its highest at the top.',
  props: {
    values: 'The values, in order.',
    variant: '`line` alone, or `area`, washed under the line in its colour, fading out below.',
    dot: 'Marks its last value with a dot.',
    color: 'One of the six chart colours, 1 to 6.',
    label:
      'What it shows: given one, a screen reader reads it with its first and last values (`sparklineSummary`); without, it’s left out, as a picture beside a number says nothing the number doesn’t.',
    format: 'How its first and last values are written for a screen reader.',
    ui: 'Classes for its parts: `root`, `line`, `area`, `dot`.',
  },
  cssVariables: {
    '--sparkline-width': 'How wide it is: `100%` of where it is.',
    '--sparkline-height': 'How tall it is: `2rem`.',
    '--sparkline-stroke-width': 'How thick its line is: `1.5`.',
    '--sparkline-area-opacity': 'How strong its area’s wash is under the line, before it fades: `0.16`.',
    '--sparkline-ring': 'The ring round its dot, the colour of what it’s on: `--editor-surface`.',
  },
  usage: `<script setup lang="ts">
import { Sparkline } from '@munsonlabs/pegboard'
</script>

<template>
  <Sparkline :values="[42, 48, 45, 51, 58, 54, 61]" variant="area" dot label="Visits" style="width: 8rem; height: 2rem" />
</template>`,
}
