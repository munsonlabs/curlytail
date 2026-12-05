import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Where a dashboard goes, as a list of links: Reka UI’s navigation menu, the current one marked, groups that open, headings between. In a folded sidebar, a rail of icons.',
  props: {
    items:
      'Its items: `{ label, icon?, to?, href?, badge?, active?, disabled?, children?, onSelect? }`, or `{ type: "label", label }` for a heading over the ones after it.',
    collapsed: 'Drawn as a rail of icons. In a sidebar, it follows the sidebar’s fold.',
    as: 'What a link with `to` is drawn as: a router’s link component (`RouterLink`, `NuxtLink`). Without, `to` goes through the app’s vue-router if it has one, or is an address.',
    label: 'What a screen reader calls it.',
    ui: 'Classes for its parts: `root`, `list`, `label`, `item`, `children`, `link`, `linkIcon`, `linkLabel`, `linkBadge`, `linkChevron`.',
  },
  events: { select: 'An item was picked, with the click: for an app with no router, or to close something.' },
  cssVariables: {
    '--dashboard-nav-link-height': 'A link’s height.',
    '--dashboard-nav-link-radius': 'A link’s corner.',
    '--dashboard-nav-link-font-size': 'A link’s words.',
    '--dashboard-nav-link-icon-size': 'A link’s icon.',
    '--dashboard-nav-link-hover-background': 'Behind a hovered link: the field grey.',
    '--dashboard-nav-link-current-background': 'Behind the current place: the field grey; an inset sidebar’s the surface.',
  },
  howItWorks: [
    'The current place is marked `aria-current="page"`: an item’s `active`, or, given `to`, the app’s router saying it’s there.',
    'Up and Down (and Home, End) move between its links, Tab leaves it: Reka UI’s.',
    'A group opens under its parent (opening itself when a child becomes the current place, or from the start with `defaultOpen`); in the rail, it opens beside it as a nav of its own, its icon marked while it holds the current place.',
    'In the rail each link is its icon alone, named by a tooltip and for a screen reader, a badge a dot, a heading a thin line.',
  ],
  tryIt: 'Tab into it and use the arrows; open Projects; fold the sidebar and open it from the rail.',
  usage: `<script setup lang="ts">
import { computed, ref } from 'vue'
import { DashboardNav, type DashboardNavItem } from '@munsonlabs/pegboard'

const current = ref('Home')
const items = computed<DashboardNavItem[]>(() =>
  ['Home', 'Inbox', 'Reports'].map((label) => ({ label, active: current.value === label })),
)
</script>

<template>
  <DashboardNav :items="items" label="Pages" @select="(item) => (current = item.label)" />
</template>`,
}
