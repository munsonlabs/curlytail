import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'How one step of something is, at a glance: a card tinted its colour, its name by a dot, how it is in a big line (“Up to date”), a line more, and what to do next at its foot. Several in a row are the steps on the way: drafts, preview, live.',
  props: {
    name: 'What step it is, by its dot: “Live”.',
    title: 'How it is, large: “Readers see it”.',
    detail: 'A line more, cut at three.',
    color:
      'Its tint, its dot’s and its name’s: `neutral`, a grey, unless this says otherwise (`success` for what’s live, `warning` for what’s waiting).',
    halo: 'A ring round its dot: what’s live.',
    as: 'The element it is: a `div` unless this says otherwise.',
    loading:
      'Standing in while it loads: its own card, plain, at least as tall, a skeleton on its name, its line, its detail and a button, busy to a screen reader.',
    ui: 'Classes for its parts: `root`, `name`, `aside`, `title`, `detail`, `actions`.',
  },
  slots: {
    aside: 'At the end of its name: a ↗ link to see it.',
    detail: 'In place of its detail.',
    actions: 'What to do next, at its foot, at its end: a soft button in it is the surface.',
  },
  cssVariables: {
    '--status-card-height': 'How tall it is at least: 12rem.',
    '--status-card-radius': 'Its corners: 18px.',
  },
  usage: `<script setup lang="ts">
import { BaseButton, StatusCard } from '@curlytail/pegboard'
</script>

<template>
  <StatusCard name="Live" title="Readers see it" detail="Release 2, 24 Nov, 18:42" color="success" halo>
    <template #aside>
      <BaseButton icon="i-lucide-arrow-right" size="xs" color="neutral" variant="ghost" aria-label="See it" />
    </template>
    <template #actions>
      <BaseButton label="Releases" size="sm" color="neutral" variant="soft" />
    </template>
  </StatusCard>
</template>`,
}
