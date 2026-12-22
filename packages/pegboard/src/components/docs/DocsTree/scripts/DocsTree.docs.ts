import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'The pages of a docs section, a group for each folder with its icon, its pages under it, the open one marked: `DashboardNav`.',
  props: {
    groups: 'The folders: `{ title, icon?, pages }`, each page `{ title, to, icon? }`.',
    current: 'The open page’s address; without it, the app’s vue-router says which is open.',
    label: 'What it is, for a screen reader: `docsPages`.',
    ui: 'Classes for its parts: `root`.',
  },
  events: {
    select: 'A page was picked.',
  },
  cssVariables: {
    '--docs-tree-link-height': 'A page’s row, `2rem`.',
    '--docs-tree-font-size': 'Its words’ size, `0.8125rem`.',
  },
  usage: `<script setup lang="ts">
import { DocsTree } from '@curlytail/pegboard'

const groups = [
  { title: 'Getting started', pages: [{ title: 'Introduction', to: '/introduction' }, { title: 'Installing', to: '/installing' }] },
]
</script>

<template>
  <DocsTree :groups="groups" current="/installing" />
</template>`,
}
