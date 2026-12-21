import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'A shape that pulses where something is still loading, sized by its class. Unseen by a screen reader: what holds it says it’s loading.',
  cssVariables: {
    '--base-skeleton-radius': 'Its corners.',
    '--base-skeleton-background': 'Its colour.',
    '--base-skeleton-animation':
      'How it moves: a pulse (`editor-skeleton-pulse`) unless this says otherwise; `editor-skeleton-shimmer` sweeps a gradient background across it.',
  },
  usage: `<script setup lang="ts">
import { BaseSkeleton } from '@curlytail/pegboard'
</script>

<template>
  <BaseSkeleton style="width: 12rem; height: 1rem" />
</template>`,
}
