import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'A line between parts, across or upright, with a word or an icon in it if it’s given one: Reka UI’s separator.',
  props: {
    orientation: 'Which way it runs: across, or upright between things in a row.',
    label: 'A word in the middle of it.',
    icon: 'An icon in the middle of it, when it has no label.',
    decorative: 'Only a line to look at, which a screen reader skips.',
    ui: 'Classes for its parts: `root` around it all, `border` each line, `container` around its word or icon, `label`, `icon`.',
  },
  cssVariables: {
    '--base-separator-length': 'How long it is: its width across, its height upright.',
    '--base-separator-margin': 'The space round it.',
    '--base-separator-color': 'Its line’s colour.',
    '--base-separator-thickness': 'Its line’s thickness.',
  },
  slots: { default: 'In place of its label or icon.' },
  usage: `<script setup lang="ts">
import { BaseSeparator } from '@munsonlabs/pegboard'
</script>

<template>
  <p>Above</p>
  <BaseSeparator label="or" />
  <p>Below</p>
</template>`,
}
