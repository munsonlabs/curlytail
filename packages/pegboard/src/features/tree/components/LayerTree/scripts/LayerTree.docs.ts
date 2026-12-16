import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A tree of layers, as a design tool's: rows that open and close, one selected, renamed by a double-click, and moved by dragging (between rows, or onto one to put it inside) or with Alt and the arrows. It changes nothing itself: a move is `move({ id, parent, index })` (`parent` `null` at the top, `index` counted once the node's taken out), and the data is the caller's to change. The arrows step through the rows, open and close them.",
  props: {
    nodes: 'The nodes at the top of the tree: `{ id, label, icon, children }`, or any shape, read through the props below.',
    idOf: "A node's id, unique in the tree.",
    labelOf: "A node's name, as its row shows it.",
    iconOf: "A node's icon (a `BaseIcon` name), or nothing.",
    childrenOf: "A node's children, a list (empty for none).",
    canNest: 'Whether a node takes children, dropped onto it or moved in; every node does, without it.',
    canMove: 'Whether a node can be moved, dragged or with Alt and the arrows; every node can, without it.',
    renamable: "Lets a row's name be changed: double-click it, or press F2 or Enter.",
    itemOf: 'What a row carries when it’s dragged, for a drop zone outside the tree to read (a canvas, say); with `landingOf`.',
    landingOf:
      'Where something dragged lands on a row (`before`, `after` or `inside`, or nothing), from what it carries and how far down the row the pointer is (0 to 1): a row of this tree’s, or anything dragged from outside it. With it, every drop is a `drop` event, and never a `move`.',
    label: 'Names the tree for a screen reader (`layerTreeLabel`, from `BaseApp`’s labels, without it).',
    ui: 'Classes for each row’s parts: `row`, `toggle` its chevron’s button, `icon`, `label`, `input` its name while it’s renamed, `actions`.',
  },
  events: {
    move: 'A row moved, by a drag or Alt and an arrow: `{ id, parent, index }`.',
    drop: 'With `landingOf`, something let go on a row: `{ item, id, position }`, for the caller to make of it. A row dropped inside is opened.',
    rename: 'A row renamed: `{ id, label }`.',
    hover: 'The id of the row pointed at, or nothing as the pointer leaves.',
  },
  cssVariables: {
    '--layer-tree-row-height': 'A row’s height (26px; 40px on a phone).',
    '--layer-tree-indent': 'How far each level is indented (14px; 16px on a phone).',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { LayerTree, moveNode, type PlainNode } from '@curlytail/pegboard/tree'

const nodes = ref<PlainNode[]>([
  {
    id: 'page',
    label: 'Page',
    icon: 'i-lucide-square',
    children: [
      { id: 'title', label: 'Title' },
      { id: 'hero', label: 'Hero image', icon: 'i-lucide-images' },
    ],
  },
])
const selected = ref('title')
</script>

<template>
  <LayerTree v-model="selected" :nodes="nodes" @move="(move) => (nodes = moveNode(nodes, move))" />
</template>`,
}
