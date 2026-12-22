import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'A page’s headings, deeper ones further in, each a link to its anchor, and the one being read marked as the page scrolls.',
  props: {
    headings: 'The headings: `{ id, text, depth }`, `id` its anchor, `depth` 2 for an `h2`.',
    offset: 'How far from the top of the window, in px, a heading counts as reached: `128`, below a header that stays.',
    label: 'Its title, and its name for a screen reader: `docsOnThisPage`.',
    ui: 'Classes for its parts: `root`, `title`, `list`, `link`.',
  },
  howItWorks: [
    'The heading marked (`aria-current="location"`) is the last whose top has scrolled above `offset`, or the first before any has; at the very bottom of the page, the last.',
  ],
  usage: `<script setup lang="ts">
import { DocsOnThisPage } from '@curlytail/pegboard'

const headings = [
  { id: 'install', text: 'Install', depth: 2 },
  { id: 'with-npm', text: 'With npm', depth: 3 },
]
</script>

<template>
  <DocsOnThisPage :headings="headings" />
</template>`,
}
