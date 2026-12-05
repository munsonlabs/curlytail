import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A group in a dock, for `DockSide`'s `#group` slot: its open panel, under a head naming it, with the group's other panels as quiet tabs, its own `actions` (a component on the panel, or the `actions` slot, given `{ panel }`), float (for a panel with `float`) and close. Drag the head to move the panel to another group or side.",
  props: {
    docks: "`useDocks()`'s answer.",
    group: "The group to draw, as `DockSide`'s `#group` slot gives it: its `active` panel and its `panels`.",
    ui: 'Classes for its parts: `head` the panel’s head, `title` its name, `actions` the buttons at its end, `tabs` the group’s other panels among them.',
  },
  usage: `<script setup lang="ts">
import { DockGroup, DockSide, useDocks } from '@munsonlabs/pegboard/docks'

const docks = useDocks({
  panels: [
    { id: 'theme', label: 'Theme', side: 'end', group: 'design', open: true },
    { id: 'json', label: 'JSON', side: 'end', group: 'design' },
  ],
})
</script>

<template>
  <DockSide :docks="docks" side="end">
    <template #group="{ group }">
      <DockGroup :docks="docks" :group="group">
        <template #default="{ panel }">
          <p>{{ panel.label }}, a tab of the design group.</p>
        </template>
      </DockGroup>
    </template>
  </DockSide>
</template>`,
}
