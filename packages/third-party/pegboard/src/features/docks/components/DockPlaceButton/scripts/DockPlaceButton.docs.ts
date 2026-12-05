import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A panel head's button that docks a floating panel on a `side`, or floats a docked one by what's selected: for a panel's `actions`. `docks` is `useDocks()`'s answer, `id` the panel's.",
  props: {
    docks: "`useDocks()`'s answer.",
    id: "The panel's id.",
    side: 'The side a floating panel is docked on: `start` or `end` (the default), as the line of text runs.',
  },
  usage: `<script setup lang="ts">
import { DockFloating, DockGroup, DockPlaceButton, useDocks } from '@munsonlabs/pegboard/docks'

const docks = useDocks({ panels: [{ id: 'inspector', label: 'Inspector', float: true, open: true }] })
</script>

<template>
  <DockFloating v-for="panel in docks.floatingOpen.value" :key="panel.id" :docks="docks" :panel="panel" :anchor="() => null">
    <DockGroup :docks="docks" :group="{ active: panel, panels: [panel] }">
      <template #actions><DockPlaceButton :docks="docks" :id="panel.id" /></template>
      <p>Its button docks it at a side.</p>
    </DockGroup>
  </DockFloating>
</template>`,
}
