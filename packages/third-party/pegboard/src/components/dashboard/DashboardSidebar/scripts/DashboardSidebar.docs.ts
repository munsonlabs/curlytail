import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A dashboard’s sidebar: its head, its nav and its foot, always there. It can be resized and folded to a rail of icons, never closed; on a phone it’s that rail, or a bar of tabs.',
  props: {
    id: 'What its width and fold are kept under, in its `DashboardGroup`.',
    items: 'Its nav’s items, drawn by `DashboardNav` when the default slot isn’t given, and what a phone’s tabs are made of.',
    as: 'What its nav’s links are drawn as, given each item’s `to`: a router’s link component.',
    side: 'Which side it’s on, as the line of text runs: `start` (the left, and right to left the right), or `end`.',
    resizable: 'Draws a handle on its edge to drag it wider or narrower, between `minSize` and `maxSize`.',
    collapsible: 'Folds to a rail of icons: from `DashboardSidebarCollapse`, from `collapsed`, or dragged narrow.',
    minSize: 'Its least width, in px.',
    maxSize: 'Its greatest width, in px.',
    defaultSize: 'Its width until it’s resized, and again after a double-click on its handle.',
    mobile: 'What it is under 640px: `rail`, its icon rail, or `tabs`, a bar of tabs floating at the bottom with the rest in More.',
    variant: 'How it sits, in place of its group’s `variant`: a floating panel, flush on the stage (`inset`), or cut off by a hairline (`flush`).',
    label: 'What a screen reader calls its nav.',
    ui: 'Classes for its parts: `root`, `header`, `body`, `footer`, `tabs`, `more`.',
  },
  models: { collapsed: 'Whether it’s folded to its rail. Kept in its group, so it’s as it was left.' },
  events: { select: 'An item of its nav was picked, with the click.' },
  slots: {
    header: 'Its head: a logo, a team’s switcher. Given `collapsed`.',
    default: 'Its nav, given `collapsed`: `DashboardNav` of `items` by default.',
    footer: 'Its foot: who’s signed in (`UserItem`). Given `collapsed`.',
  },
  cssVariables: {
    '--dashboard-sidebar-background': 'Behind it: the surface, by default; the stage, inset.',
    '--dashboard-sidebar-rail-width': 'How wide its rail is: 3.5rem.',
    '--dashboard-sidebar-header-height': 'Its head’s least height, the navbar’s.',
  },
  howItWorks: [
    'It has no close button and is never hidden: folded, it’s a rail of icons, each named by a tooltip, a badge a dot, a heading a line, and a group opening beside it.',
    'Floating, it’s a rounded panel, and its rail a slim one; on a phone the rail is a pill floating down the side, as the tabs float along the bottom. Inset, it has no surface of its own, and its current place is the page’s surface.',
    'Its handle is dragged, or focused and moved with the arrows (Home and End to its least and greatest width); dragged below half way to the rail, a collapsible one folds, and dragged out again it opens.',
    'Under 640px wide (the group’s width, not the window’s), `mobile: "rail"` makes it the rail, whatever it was, with no handle and no fold; `mobile: "tabs"` draws the first places as tabs in a floating bar and puts the rest, and its head and foot, in More: a popover, or on a phone (`useNarrowScreen`) a sheet, as every menu is there.',
  ],
  tryIt: 'Drag its edge narrow until it folds; fold it with the button; set the frame to a phone’s width.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { DashboardGroup, DashboardPanel, DashboardSidebar, UserItem, type DashboardNavItem } from '@munsonlabs/pegboard'

const collapsed = ref(false)
const nav: DashboardNavItem[] = [
  { label: 'Home', icon: 'i-lucide-house', active: true },
  { label: 'Inbox', icon: 'i-lucide-inbox', badge: 4 },
]
</script>

<template>
  <DashboardGroup>
    <DashboardSidebar v-model:collapsed="collapsed" :items="nav" resizable collapsible>
      <template #footer><UserItem name="Ada Lovelace" description="ada@acme.test" /></template>
    </DashboardSidebar>
    <DashboardPanel><p>The page.</p></DashboardPanel>
  </DashboardGroup>
</template>`,
}
