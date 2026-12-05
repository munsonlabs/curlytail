import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'The frame a dashboard is drawn in: its sidebar and its panels side by side, the whole height it’s given. It remembers how they were left.',
  props: {
    storageKey: 'What the sizes and the sidebar’s fold are kept under in this browser, each part’s by its `id` after it.',
    persistent: 'Keeps them at all: false starts every part as its props say, each time.',
    narrowBelow: 'The width, in px, it’s a phone’s below: 640 (`NARROW_BELOW`).',
    variant:
      'How its parts sit. `floating`: the sidebar and each panel a rounded surface on the stage, a gap round them, as the playground’s panels are. `inset`: the sidebar flush on the stage, the page one raised surface beside it. `flush`: one surface, hairlines between.',
    ui: 'Classes for its parts: `root`.',
  },
  slots: {
    default: 'A `DashboardNavbar` for its top bar, the sidebar and the panels, given `narrow`: whether the group is a phone’s width.',
  },
  cssVariables: {
    '--dashboard-group-height': 'How tall it is: all of what holds it, by default.',
    '--dashboard-group-gap': 'Round and between its parts, floating or inset: 0.75rem, 0.5rem on a phone.',
  },
  howItWorks: [
    'It measures its own width, not the window’s, so it’s a phone’s below `narrowBelow` (640px, `NARROW_BELOW`) wherever it’s drawn, a frame in a page too: a sidebar is a rail there, or a bar of tabs, and a panel’s handle goes.',
    'Its parts read `variant` from it (a sidebar may have its own), and a panel gives the cards and stat tiles in it theirs: `subtle`, filled and unlined, on a floating or inset page; `outline` on a flush one.',
    'Given a `DashboardNavbar` of its own, outside a panel, it leaves room along its top for it: floating, two pills over the sidebar and the panels, as the playground’s are.',
    'A sidebar’s width and fold, and a panel’s width, are kept with `useStored` under `storageKey`, so a reload finds them as they were.',
  ],
  tryIt: 'Drag the sidebar’s edge (the handle’s in the gap), fold it, and reload: it’s as you left it.',
  usage: `<script setup lang="ts">
import { DashboardGroup, DashboardNavbar, DashboardPanel, DashboardSidebar, type DashboardNavItem } from '@munsonlabs/pegboard'

const nav: DashboardNavItem[] = [
  { label: 'Home', icon: 'i-lucide-house', active: true },
  { label: 'Settings', icon: 'i-lucide-sliders-horizontal' },
]
</script>

<template>
  <DashboardGroup storage-key="my-app:dashboard" style="height: 100vh">
    <DashboardSidebar :items="nav" resizable collapsible />
    <DashboardPanel>
      <template #header><DashboardNavbar title="Home" /></template>
      <p>The page.</p>
    </DashboardPanel>
  </DashboardGroup>
</template>`,
}
