import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A side's dock: its open groups, stacked down a column, sharing its height (a panel marked `fit` only as tall as it needs). The gap between any two is dragged to share the height between them, a `fit` one then sized as the others are until the gap is double-clicked. A closed group isn't drawn; it keeps its place, so a panel opened again comes back where it was.",
  props: {
    docks: "`useDocks()`'s answer.",
    side: "Which side's dock it is, as the line of text runs: `start` (the left, and right to left the right), or `end`.",
    ui: 'Classes for its parts: `group` round each group, `split` the gap between two that resizes them, `splitLine` the line lit in it, `edge` the side’s edge that resizes it, `edgeLine` its line.',
  },
  cssVariables: {
    '--dock-side-gap': 'The space between its groups, which a drag resizes the groups either side across (0.5rem).',
    '--dock-side-accent': 'The colour of a gap’s or the edge’s line while it’s pointed at or dragged (`--editor-primary`).',
  },
  usage: `<script setup lang="ts">
import { DockGroup, DockSide, useDocks } from '@curlytail/pegboard/docks'

const docks = useDocks({ panels: [{ id: 'layers', label: 'Layers', side: 'start', open: true }] })
</script>

<template>
  <DockSide :docks="docks" side="start" style="position: fixed; inset-block: 0; inset-inline-start: 0">
    <template #group="{ group }">
      <DockGroup :docks="docks" :group="group">
        <template #default="{ panel }">{{ panel.label }}</template>
      </DockGroup>
    </template>
  </DockSide>
</template>`,
}
