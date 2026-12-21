import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A grid of cards while it's fetched, at the cards' own sizes, so nothing moves when they arrive: each a preview on the canvas's colour and a foot with a name, a line under it and a button, under a `heading`'s pill. On `CardGrid`'s grid, as the cards it stands for are: one column on a phone, two from 640px, `columns` from 1024px. Nothing reads as \"empty\" before it's known.",
  props: {
    cards: 'How many cards it shows.',
    heading: "Whether a heading's pill comes before them.",
    columns: 'How many across from 1024px, as the `CardGrid` it stands for has: 3.',
    label: 'What it says to a screen reader while it waits: the `skeletonLabel` label unless said.',
  },
  usage: `<script setup lang="ts">
import { CardGridSkeleton } from '@curlytail/pegboard'
</script>

<template>
  <CardGridSkeleton :cards="6" label="Loading the pages" />
</template>`,
}
