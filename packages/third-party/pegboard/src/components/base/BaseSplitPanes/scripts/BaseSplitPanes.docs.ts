import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Two or more panes side by side (or one above another) with a handle between each that resizes them: Reka UI’s splitter. Each pane is the slot named for its `id`.',
  props: {
    panes: 'The panes, each `{ id, label?, size?, minSize?, maxSize?, collapsible?, collapsedSize? }`, sizes in percent of the split.',
    orientation: 'Side by side (`horizontal`) or one above another (`vertical`).',
    storageKey: 'Where its sizes are kept in this browser, so they’re as they were left next time; without one they start at each pane’s `size`.',
    stack: 'On a phone, a side-by-side split stacks one above another instead.',
    ui: 'Classes for its parts: `root`, `pane`, `handle`.',
  },
  cssVariables: {
    '--base-split-panes-line-color': 'The line a handle draws between two panes.',
    '--base-split-panes-line-active-color': 'That line while the handle is hovered, dragged or focused.',
  },
  events: { layout: 'The panes’ sizes, in percent, as they change.' },
  slots: { '[id]': 'A pane, by its id, given `collapsed`, `collapse`, `expand` and `resize(size)`.' },
  howItWorks: [
    'A handle is dragged, or focused and moved with the arrows (Home and End to the ends, F6 to the next handle): all Reka UI’s. A screen reader hears it as a separator with its value.',
    'A collapsible pane dragged below its least size folds to its `collapsedSize`; its slot’s `collapse` and `expand` do the same from a button.',
    'Given a `storageKey`, the sizes are kept with `useStored`, so a reload finds them as they were.',
    'On a phone a side-by-side split stacks (unless `stack` is false), and every handle shows a grip a finger can hold.',
  ],
  tryIt: 'Drag a handle, or Tab to it and use the arrows; fold the layers away from their button.',
  usage: `<script setup lang="ts">
import { BaseSplitPanes } from '@munsonlabs/pegboard'

const panes = [
  { id: 'layers', label: 'Layers', size: 25, minSize: 15, collapsible: true },
  { id: 'canvas', label: 'Canvas', size: 75, minSize: 40 },
]
</script>

<template>
  <BaseSplitPanes :panes="panes" storage-key="my-app:panes" style="height: 20rem">
    <template #layers><p>Layers</p></template>
    <template #canvas><p>Canvas</p></template>
  </BaseSplitPanes>
</template>`,
}
