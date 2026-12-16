import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'The pages of a part of an app as tabs in a floating pill, each a link, the one you’re on marked (`aria-current="page"`) by a highlight that slides to it. Short of room, they fold: to their icons, then to one menu showing the page you’re on.',
  props: {
    items:
      'The pages: `{ label, icon?, to, count?, current? }`, each a link to `to`; `count` in a chip after its label; `current` when the app’s router can’t say which is open.',
    label: 'What the navigation is, for a screen reader: the library’s name, say.',
    folded: '`0` whole; `1` their icons, each named by a tooltip and its `aria-label`; `2` one menu, its button showing the page you’re on.',
    glide:
      'A name for a page change to glide it by (`glideName`): the pill is it, its highlight `<glide>-highlight` and each tab `<glide>-tab-<id>`, so they move into place as the page changes, the highlight from the tab it was on.',
    ui: 'Classes for its parts: `root` the pill, `highlight` what slides, `tab` each link, `count` a count’s chip, `menu` the folded menu.',
  },
  howItWorks: [
    'Which page is open is asked of the app’s vue-router (`useIsCurrentRoute`), as a link’s own state is, so a tab stays on for a page nested under its own (`/settings/api` under `/settings`); a tab’s `current` says so where there’s no router.',
    'The highlight is measured from the open tab after each change, and moves on the spring the rest of the editor moves on; with less motion asked for, it jumps.',
    'Folding is the app’s to decide (pegboard’s `useFitLevel` across its bar, say): a tab’s name is never lost, as a tooltip and label when folded to icons, and in the menu’s rows.',
  ],
  usage: `<script setup lang="ts">
import { PageTabs } from '@curlytail/pegboard'

const tabs = [
  { label: 'Widgets', icon: 'i-lucide-house', to: '/libraries/news', count: 12, current: true },
  { label: 'Theme', icon: 'i-lucide-sliders-horizontal', to: '/libraries/news/theme' },
  { label: 'Releases', icon: 'i-lucide-history', to: '/libraries/news/releases' },
]
</script>

<template>
  <PageTabs :items="tabs" label="News" />
</template>`,
}
