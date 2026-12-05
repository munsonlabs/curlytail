import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "Where what's selected is, as breadcrumbs: each node from the top of the tree to it (Page › Header › Title), any one picked to select it instead (`v-model`, its id). It's given the `path` itself, or the tree's `nodes` to find it in (read as `LayerTree` reads them). When they don't fit, those in the middle fold into a menu; the arrows, Home and End move between them.",
  props: {
    path: 'The path itself, outermost first and the selected node last: `{ id, label, icon? }` each.',
    nodes: "Or the tree's top nodes, for the path to the selected one to be found in.",
    idOf: "A node's id, unique in the tree.",
    labelOf: "A node's name, as its crumb shows it.",
    iconOf: "A node's icon (a `BaseIcon` name), or nothing.",
    childrenOf: "A node's children, a list (empty for none).",
    max: 'The most crumbs shown, the menu of the rest counted as one; as many as its width has room for, without it.',
    label: 'Names the path for a screen reader (`selectionPathLabel`, from `BaseApp`’s labels, without it).',
    ui: 'Classes for its parts: `list`, `item` each crumb with its chevron, `crumb` its button (and the menu’s), `icon`, `label`, `chevron`.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { SelectionPath } from '@munsonlabs/pegboard/tree'

const nodes = [
  { id: 'page', label: 'Page', children: [{ id: 'header', label: 'Header', children: [{ id: 'title', label: 'Title' }] }] },
]
const selected = ref('title')
</script>

<template>
  <SelectionPath v-model="selected" :nodes="nodes" />
</template>`,
}
