import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'Something under way, as a turning ring: what a place shows while it waits, said to a screen reader by its `label`.',
  props: {
    size: 'How big it is.',
    color: 'Its ring: `neutral` for muted grey, the rest their token’s colour.',
    label: 'What’s under way, for a screen reader: the `loading` label unless said.',
    ui: 'Classes for its parts: `root` around it, `ring` the drawing, `track` its faint circle, `arc` the quarter that turns, `label` what a screen reader hears.',
  },
  cssVariables: {
    '--base-spinner-size': 'Its width and height.',
    '--base-spinner-color': 'Its ring’s colour, whatever its `color` (`currentcolor` for its text’s).',
  },
  howItWorks: [
    'It’s a status, so a screen reader says its label once when it appears.',
    'For a reader who’s asked for less motion it doesn’t turn: the ring stands still, a quarter of it drawn darker.',
  ],
  usage: `<script setup lang="ts">
import { BaseSpinner } from '@munsonlabs/pegboard'
</script>

<template>
  <BaseSpinner label="Loading" />
</template>`,
}
