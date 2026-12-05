import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Which workspace, team or publication a dashboard is showing, and the others to switch to: its logo and name, opening a list of each one’s logo, name and a line about it, the current one ticked. In a navbar’s pill it’s the logo and name; in a sidebar’s head, as wide as it with its line under the name; in a folded rail, the logo alone, its list opening beside the rail.',
  props: {
    items:
      'The workspaces, each `{ label, value?, description?, avatar?, active?, disabled? }`: `avatar` a `BaseAvatar`’s props (`src`, `text`), its first letter on ink unless said.',
    actions: 'Menu items after a line under them: “New publication”.',
    collapsed: 'Draws the logo alone. Unset, it is when it’s in a folded sidebar.',
    label: 'What the list is, to a screen reader, and its sheet’s title on a phone: the `dashboardSwitcherList` label unless said.',
    ui: 'Classes for its parts: `root`, `logo`, `text`, `name`, `description`, `trailing`, `content`, `item`, `action`.',
  },
  models: {
    modelValue: 'The current workspace’s `value` (its `label` when it has none); unset, the one marked `active`, else the first.',
    open: 'Whether its list is open.',
  },
  events: { select: 'A workspace was picked, with it.' },
  howItWorks: [
    'Reka UI’s dropdown menu, the workspaces a radio group in it: the arrows move through them, a letter jumps to one, Enter picks, Escape closes and puts focus back on it.',
    'It reads where it is from the dashboard: in a `DashboardNavbar` it’s compact; in a sidebar’s `header` slot, the sidebar’s width; folded to a rail, the logo alone, named “Harbour Post: switch to another” (`dashboardSwitcher`) with a tooltip, its list opening to the rail’s side.',
    'On a phone (`useNarrowScreen`) its list is the sheet every menu is there (`BaseDropdownMenu`’s), titled with `label`: each workspace a radio with its logo and line, then the actions.',
  ],
  tryIt: 'Open it and arrow to another publication; fold the sidebar and open it from the rail.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { DashboardSwitcher, type DashboardSwitcherItem } from '@munsonlabs/pegboard'

const workspace = ref('acme')
const workspaces: DashboardSwitcherItem[] = [
  { value: 'acme', label: 'Acme', description: 'Pro plan' },
  { value: 'globex', label: 'Globex', description: 'Free plan' },
]
</script>

<template>
  <DashboardSwitcher v-model="workspace" :items="workspaces" :actions="[{ label: 'New workspace', icon: 'i-lucide-plus' }]" />
</template>`,
}
