import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A dashboard’s head bar: the button that folds the sidebar, an icon, the title, and what acts on the page. In a panel’s header it’s that panel’s head; in the group, beside the sidebar, it’s the bar along the top of all of them.',
  props: {
    title: 'The page’s title, its `h1`.',
    icon: 'An icon before the title.',
    toggle: 'Draws `DashboardSidebarCollapse` at its start, there while the sidebar can fold.',
    toggleSide: 'Which side the sidebar is on, `start` or `end`, for that button’s icon.',
    ui: 'Classes for its parts: `root`, `start` and `end` (its two ends, the pills when floating), `leading`, `icon`, `title`, `left`, `right`, `trailing`.',
  },
  slots: {
    leading: 'Before the title, after the fold button.',
    title: 'The title, in place of `title`: a breadcrumb.',
    left: 'Just after the title.',
    right: 'At the end: buttons, a search.',
    trailing: 'After `right`: who’s signed in, a `UserItem` that’s its avatar alone in a navbar.',
  },
  cssVariables: {
    '--dashboard-navbar-height': 'How tall it is: 3rem, a sidebar head’s.',
    '--dashboard-navbar-padding-inline': 'Its padding at each end.',
    '--dashboard-navbar-title-size': 'The title’s size.',
    '--dashboard-navbar-pill-height': 'How tall its pills are along the top of a floating group: 2.25rem, a toolbar’s.',
  },
  howItWorks: [
    'Its buttons are the toolbars’ size, 28px with 14px icons, whatever size they were given.',
    'In a floating or inset panel it’s the panel’s head, with no line under it; in a flush one, a hairline.',
    'Put in the group, not a panel, it’s the top bar over the sidebar and the panels, and the group leaves room for it. Floating, its two ends are pills on the stage (`.editor-pill`), the start the switcher, the fold button and the title, the end what acts and who’s signed in, as the playground’s own bars are; inset, a bar on the stage; flush, a bar with a hairline under it.',
    'A `UserItem` in it is its avatar alone, at a button’s size, its name a tooltip and its menu opening under it.',
  ],
  usage: `<script setup lang="ts">
import { BaseButton, DashboardNavbar } from '@munsonlabs/pegboard'
</script>

<template>
  <DashboardNavbar title="Inbox" icon="i-lucide-inbox">
    <template #right>
      <BaseButton label="New message" icon="i-lucide-plus" color="neutral" />
    </template>
  </DashboardNavbar>
</template>`,
}
