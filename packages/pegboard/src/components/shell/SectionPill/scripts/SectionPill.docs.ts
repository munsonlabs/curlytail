import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A section of a page named by a small floating pill, how many it holds in a chip beside the name, and a control at the row’s end (an order to list in). Over a dotted stage, as a studio’s home page lists its libraries.',
  props: {
    label: 'The section’s name.',
    count: 'How many are in it, in a darker chip after the name; none drawn when unset (`0` is drawn).',
    as: 'The heading it is: an `h2` unless this says otherwise (`h3`, or a `div` when it isn’t a heading).',
    ui: 'Classes for its parts: `root` the row, `heading` the pill, `count` its chip, `control` round what’s at its end.',
  },
  slots: {
    default: 'In place of its label.',
    control: 'At the row’s end, the pill’s height: an `EditorSegmented` of `size="md"`, a button.',
  },
  cssVariables: {
    '--section-pill-height': 'The pill’s height, and the control’s room: 32px, on a 24px row.',
    '--section-pill-radius': 'The pill’s corners.',
  },
  howItWorks: [
    'The pill is taller than its row and centred on it, so a page laid out on a grid of 24px keeps its lines below it.',
    'Short of room, the control goes under the pill, at the end, and what’s in it wraps onto another line rather than run off the page.',
  ],
  usage: `<script setup lang="ts">
import { BaseButton, SectionPill } from '@curlytail/pegboard'
</script>

<template>
  <SectionPill label="Libraries" :count="4">
    <template #control>
      <BaseButton label="Add" icon="i-lucide-plus" color="neutral" variant="soft" size="sm" />
    </template>
  </SectionPill>
</template>`,
}
