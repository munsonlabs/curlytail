import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "While a panel's dragged (`startPanelDrag`): where it can land, faintly, then one highlight that glides to the place under the pointer: round a group or an empty side, with what dropping there does, or a line in the gap where a split would go. The panel follows the pointer (`#ghost`, `{ panel }`; its label by default).",
  props: {
    docks: "`useDocks()`'s answer.",
    ui: 'Classes for its parts: `place` each place it can land, `highlight` the one under the pointer, `label` what dropping there does, `ghost` what follows the pointer.',
  },
  cssVariables: {
    '--dock-drop-zones-accent': 'The colour of the places, the highlight and its label (`--editor-primary`).',
  },
  usage: `<script setup lang="ts">
import { DockDropZones, useDocks } from '@munsonlabs/pegboard/docks'

const docks = useDocks({ panels: [{ id: 'layers', label: 'Layers', side: 'start', open: true }] })
</script>

<template>
  <!-- Once, after the sides: the places a dragged panel can land. -->
  <DockDropZones :docks="docks" />
</template>`,
}
