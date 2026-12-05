import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'The top of a page in a panel: its title, large, a quieter part after it (“Newsroom this week”), a line under it, and what acts on the page at its end, wrapping under the title when there’s no room beside it.',
  props: {
    title: 'The page’s name.',
    titleMuted: 'Words after the title, in the same heading but quieter: what it’s of, or when.',
    description: 'A line under the title.',
    as: 'The heading it is: `h1` unless the page has one already (a top bar’s title), then `h2`.',
    centred: 'Its title and line centred, its actions under them: a page that opens on one thing.',
    ui: 'Classes for its parts: `root`, `wrapper`, `title`, `muted`, `description`, `actions`.',
  },
  slots: {
    title: 'In place of the title.',
    muted: 'In place of `titleMuted`.',
    description: 'In place of the description.',
    actions: 'At its end: a range to pick, filters, a button. Buttons in it are the toolbar’s size.',
  },
  cssVariables: {
    '--dashboard-page-header-title-size': 'How big its title is: 40px, on a 48px line.',
    '--dashboard-page-header-padding-block': 'The space above and below it.',
  },
  usage: `<script setup lang="ts">
import { BaseButton, DashboardPageHeader } from '@curlytail/pegboard'
</script>

<template>
  <DashboardPageHeader title="Newsroom" title-muted="this week" description="How the paper is read.">
    <template #actions>
      <BaseButton label="Export" color="neutral" variant="outline" />
    </template>
  </DashboardPageHeader>
</template>`,
}
