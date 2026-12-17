import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'One thing in a list and how it is: its `StatusDot`, its name with a badge, where it is in code (an address), a note on what it has now, why it failed, and what can be done to it at the end of the row.',
  props: {
    title: 'Its name.',
    color: 'Its dot’s colour, how it is: `success` working, `error` failed, `neutral` not known yet (the default); as `StatusDot` reads it.',
    badge: 'A word beside its name that sets it apart from the others (the one in use).',
    detail: 'Where it is, in code: an address or a path, on one line, cut short with its whole in a tooltip.',
    note: 'What it has now, quieter: a version, a count.',
    error: 'Why it isn’t working, in the error colour.',
    as: 'The element it is: `li` in a list. A `div` by default.',
    ui: 'Classes for its parts: `root`, `dot`, `body`, `title`, `badge`, `detail`, `note`, `error`, `actions`.',
  },
  slots: {
    note: 'The note, for one with code in it.',
    actions: 'Buttons at the end of the row, after its words, under them when there’s no room.',
  },
  howItWorks: ['Its words take the room; its actions go to the end of the line, and wrap under them on a phone.'],
  tryIt: 'Narrow the page: the actions go under the words, and a long address is cut short.',
  usage: `<script setup lang="ts">
import { BaseButton, StatusRow } from '@curlytail/pegboard'
</script>

<template>
  <ul>
    <StatusRow as="li" title="Production" badge="In use" detail="https://app.example.com/curlytail" note="News 5.20.0" color="success">
      <template #actions><BaseButton label="Edit" size="sm" color="neutral" variant="outline" /></template>
    </StatusRow>
  </ul>
</template>`,
}
