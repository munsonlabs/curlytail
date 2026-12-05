import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'How far something has got, as a bar: Reka UI’s progress. A number fills it that far; `null` is a bar that moves, for something whose end isn’t known.',
  props: {
    value: 'How far it’s got, out of `max`; `null` while that isn’t known.',
    max: 'What the value is out of.',
    size: 'How thick the bar is.',
    color: 'Its fill: `neutral` for ink, the rest their token’s colour.',
    label: 'What’s under way, for a screen reader: the `progress` label unless said.',
    ui: 'Classes for its parts: `root` the track, `indicator` its fill.',
  },
  cssVariables: {
    '--base-progress-height': 'How thick it is.',
    '--base-progress-radius': 'Its corners.',
    '--base-progress-background': 'Its track’s colour, under the fill.',
  },
  howItWorks: [
    'A screen reader hears it as a progress bar, named by its `label`, with its value out of `max`: Reka UI’s.',
    'With no value it slides a short fill along the bar; for a reader who’s asked for less motion it’s a still, faint fill instead.',
  ],
  usage: `<script setup lang="ts">
import { BaseProgress } from '@munsonlabs/pegboard'
</script>

<template>
  <BaseProgress :value="40" label="Uploading" />
</template>`,
}
