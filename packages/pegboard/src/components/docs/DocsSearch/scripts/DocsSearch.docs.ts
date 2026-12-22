import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A search field for a docs site, opening pegboard’s command palette over the site’s index with a click or ⌘K: pages by their titles, headings with their page’s, grouped by section.',
  props: {
    items: 'What it finds: `{ title, to, section?, page?, description?, icon? }`, `page` the title of the page a heading is on.',
    compact: 'Its icon alone, named for a screen reader, where there’s no room for its words; ⌘K still opens it.',
    ui: 'Classes for its parts: `root` (a `BaseButton`), `kbd` its keys.',
  },
  models: {
    open: 'Whether the palette is open.',
  },
  howItWorks: [
    'Each section’s pages come before its headings, so the palette lists pages until something’s typed.',
    'Picking one goes to its `to` through the app’s vue-router, or as a link without one.',
  ],
  usage: `<script setup lang="ts">
import { DocsSearch } from '@curlytail/pegboard'

const items = [
  { title: 'Installing', to: '/installing', section: 'Guide' },
  { title: 'With npm', to: '/installing#with-npm', section: 'Guide', page: 'Installing' },
]
</script>

<template>
  <DocsSearch :items="items" />
</template>`,
}
