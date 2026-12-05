import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'Several avatars overlapping, the ones past `max` counted as one more: “+3”.',
  props: {
    items: 'Each avatar’s props: `{ src?, alt?, text?, icon? }`.',
    max: 'How many show before the rest are counted.',
    size: 'Every avatar’s size.',
    ui: 'Classes for its parts: `root`, `item`, `more`.',
  },
  cssVariables: {
    '--base-avatar-group-overlap': 'How far each overlaps the one before.',
    '--base-avatar-group-ring': 'The ring between them: the surface they’re on.',
  },
  usage: `<script setup lang="ts">
import { BaseAvatarGroup } from '@munsonlabs/pegboard'

const team = [{ alt: 'Ada Lovelace' }, { alt: 'Grace Hopper' }, { alt: 'Alan Turing' }, { alt: 'Edsger Dijkstra' }]
</script>

<template>
  <BaseAvatarGroup :items="team" :max="3" />
</template>`,
}
