import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Which page of a list is shown, and the others to go to: Reka UI’s pagination, as pegboard’s buttons. Beside a `DataTable`, it shows a page of its rows at a time.',
  props: {
    total: 'How many items there are, on every page.',
    pageSize: 'How many are on a page.',
    siblings: 'How many pages it shows each side of the one shown, before an ellipsis.',
    showEdges: 'Always shows the first and last pages.',
    variant: '`pages`: Previous, a button for each page near it, and Next. `compact`: the arrows either side of “Page 2 of 9”.',
    size: 'How big its buttons are.',
    disabled: 'Can’t be turned.',
    label: 'What the navigation is called, in place of the `pagination` label.',
    ui: 'Classes for its parts: `root` (the `<nav>`), `list`, `previous`, `next`, `page`, `ellipsis`, `status` (the compact one’s words).',
  },
  models: { page: 'The page shown, from 1.' },
  cssVariables: {
    '--pagination-gap': 'The space between its buttons.',
    '--pagination-page-width': 'The narrowest a page’s button is.',
  },
  howItWorks: [
    'It’s a `<nav>`; each page is a button named “Page 3”, the one shown marked `aria-current="page"`. Previous and Next turn off at the ends.',
    'Its buttons wrap onto a second line where they don’t fit: on a phone, `compact` fits in one.',
    'Tab reaches each button, and Enter or Space goes to its page.',
    'The words are `useLabels()`’s: `paginationPrevious`, `paginationNext`, `paginationPage`, `paginationCompact`.',
  ],
  tryIt: 'Go to the last page, then step back with Previous.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { Pagination } from '@munsonlabs/pegboard'

const page = ref(1)
</script>

<template>
  <Pagination v-model:page="page" :total="120" :page-size="10" />
</template>`,
}
