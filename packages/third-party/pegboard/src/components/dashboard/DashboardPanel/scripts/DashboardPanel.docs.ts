import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'A column of a dashboard: a head (its navbar, its toolbar), a body that scrolls, a foot. One that isn’t resizable takes the room left.',
  props: {
    id: 'What its width is kept under, in its `DashboardGroup`.',
    label: 'What its handle is called, for a screen reader: “Resize {label}”.',
    resizable: 'Has a set width, and a handle on its end edge to drag it, between `minSize` and `maxSize`.',
    minSize: 'Its least width, in px.',
    maxSize: 'Its greatest width, in px.',
    defaultSize: 'Its width until it’s resized, and again after a double-click on its handle.',
    ui: 'Classes for its parts: `root`, `header`, `body`, `footer`.',
  },
  slots: { header: 'Above the body: a `DashboardNavbar`, a `DashboardToolbar`.', default: 'Its body, which scrolls.', footer: 'Below the body.' },
  cssVariables: {
    '--dashboard-panel-background': 'Behind it.',
    '--dashboard-panel-padding': 'Round its body.',
    '--dashboard-panel-gap': 'Between what’s in its body.',
  },
  howItWorks: [
    'Floating, it’s a rounded surface on the stage, its handle in the gap beside it; inset, the panels side by side are one raised page, a hairline between them; flush, a hairline at its edge.',
    'On a floating or inset page the cards and stat tiles in it are `subtle` unless they say otherwise: filled a step off the surface, with no line round them.',
    'Its handle is dragged, or focused and moved with the arrows; its width is kept with `useStored` by its `id`.',
    'Under 640px wide it shares the room, with no handle; with the sidebar’s tabs showing, its body leaves room for them at the bottom.',
  ],
  usage: `<script setup lang="ts">
import { DashboardGroup, DashboardNavbar, DashboardPanel } from '@munsonlabs/pegboard'
</script>

<template>
  <DashboardGroup storage-key="my-app:inbox">
    <DashboardPanel id="inbox" resizable :default-size="240">
      <template #header><DashboardNavbar title="Inbox" :toggle="false" /></template>
      <p>Messages</p>
    </DashboardPanel>
    <DashboardPanel>
      <p>The message</p>
      <template #footer><p>Saved a moment ago</p></template>
    </DashboardPanel>
  </DashboardGroup>
</template>`,
}
