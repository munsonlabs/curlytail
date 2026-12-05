import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'A shape that pulses where something is still loading, sized by its class. Unseen by a screen reader: what holds it says it’s loading.',
  cssVariables: {
    '--base-skeleton-radius': 'Its corners.',
    '--base-skeleton-background': 'Its colour.',
  },
  usage: `<script setup lang="ts">
import { BaseSkeleton } from '@munsonlabs/pegboard'
</script>

<template>
  <BaseSkeleton style="width: 12rem; height: 1rem" />
</template>`,
}
