import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "On a phone, the docks' panels one at a time, in a sheet from the bottom with the page still usable behind it: the one `showPanel` or `togglePanel` chose, with a button in its head for each of the others, after the panel's own actions (the `#actions` slot, given `{ panel }`, or else the panel's `actions` component, as `DockGroup` draws them). It opens part way up, and its handle drags it up to nearly the whole screen. A finger swiped sideways across it moves to the next panel or the one before, in the order the panels were given, the new one sliding in from that side. Its default slot draws the panel, as `DockGroup`'s does, given `{ panel }`.",
  props: {
    docks: "The docks whose panels it shows, `useDocks()`'s.",
    ui: 'Classes for its parts: `panel` round the panel shown.',
  },
  usage: `<script setup lang="ts">
import { DockSheet, useDocks } from '@munsonlabs/pegboard/docks'

const docks = useDocks({
  panels: [
    { id: 'layers', label: 'Layers', icon: 'i-lucide-panel-left', side: 'start', open: true },
    { id: 'theme', label: 'Theme', icon: 'i-lucide-panel-right', side: 'end' },
  ],
})
</script>

<template>
  <!-- On a phone, the panels one at a time in a sheet from the bottom. -->
  <DockSheet v-if="docks.sheet.value" :docks="docks">
    <template #default="{ panel }">
      <p>{{ panel.label }}</p>
    </template>
  </DockSheet>
</template>`,
}
