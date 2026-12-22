import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A docs site's frame: floating pills over the page as the studio's header has them, its logo at the start, its tabs in the middle, search, the theme and a link to the source at the end; the tree of pages on the left, the page, and “On this page” on the right.",
  props: {
    tabs: "`PageTabs`' items, the site's sections, in the header's middle; the open one has `current`, since a tab links to its section's first page.",
    groups: 'The tree of the open section: `{ title, icon?, pages }`, each page `{ title, to }`. Without it, the page has the whole width.',
    headings: 'The page’s headings, `{ id, text, depth }`, for “On this page”.',
    search: 'What search finds, `{ title, to, section?, page? }`: given, the header has a search field.',
    current: 'The open page’s address, which the tree marks; a change closes the drawer.',
    source: 'An address for the site’s code, drawn as a GitHub button.',
    ui: 'Classes for its parts: `root`, `header`, `logo`, `actions`, `tree`, `page`, `headings`, `footer`.',
  },
  slots: {
    default: 'The page.',
    logo: 'The site’s name and mark, at the start of the header.',
    actions: 'Buttons before the theme’s.',
    footer: 'Under everything, as wide as the page, with no line over it: room for floating pills, as the header’s.',
  },
  cssVariables: {
    '--docs-layout-width': 'How wide the page goes, `90rem`.',
  },
  howItWorks: [
    'Short of room its pills fold a step at a time, as the studio’s header does (`useFitLevel`), always in one row: 1 the tabs their icons, 2 the tabs one menu showing the open one, 3 search its icon (⌘K still opens it), 4 the theme and the source one More menu.',
    'A page built as HTML is drawn before its script can fold them: on a screen where they may not fit whole, the pills wait for the fold, so they’re first seen folded and never move.',
    'Narrower, “On this page” goes; narrower still, the tree goes into pegboard’s sheet, floating clear of the screen’s edges, which its menu button opens and picking a page closes.',
    'The tree and the headings are panels on the page (`EditorSurface`), held in place as it scrolls. The header stays at the top too, so a heading jumped to is placed below it: the layout sets `--prose-scroll-margin`, which `Prose` reads.',
  ],
  usage: `<script setup lang="ts">
import { DocsLayout, Prose } from '@curlytail/pegboard'

const groups = [{ title: 'Getting started', pages: [{ title: 'Introduction', to: '/introduction' }] }]
</script>

<template>
  <DocsLayout :groups="groups" current="/introduction" source="https://example.com/source">
    <template #logo><strong>Example</strong></template>
    <Prose html="<p>Welcome.</p>" />
  </DocsLayout>
</template>`,
}
