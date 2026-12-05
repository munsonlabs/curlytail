import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "The menu a right-click opens, where it was clicked: over `target` (an element, or a function finding it, for one drawn later), and only when `when(event)` says so. `when` is also where the host picks what was clicked. `items` are groups of items, as a `BaseDropdownMenu` takes them: `{ label, icon, kbds, color: 'error', disabled, onSelect }`. A touch held there opens it too, as a phone has no right-click; on a phone it's a sheet of the same items, `title`d.",
  props: {
    target: "The element it opens over, or a function finding it, for one that's drawn later.",
    items: 'Groups of items, as a `BaseDropdownMenu` takes them, with a line between each group.',
    when: "Whether a right-click opens it, given the click: the browser's own menu opens where it says no.",
    title: 'What the sheet it is on a phone says at its top, and the menu’s name for a screen reader: `contextMenuTitle` unless said.',
    ui: 'Classes for its parts, as a `BaseDropdownMenu`’s are named: `content` the menu, `separator` between groups, `item`, `itemLeadingIcon`, `itemLabel`, `itemTrailingKbds`.',
  },
  howItWorks: [
    'One `contextmenu` listener on `target`. Each right-click asks `when(event)` first: no, and the browser’s own menu opens as usual.',
    '`when` is also where the host picks what was clicked (`event.target.closest(...)`), so the menu’s `items` are already about that thing when they’re drawn.',
    'Yes, and it cancels the browser’s menu and keeps the pointer’s place. A `BasePopover` is placed against a box of no size at that point (its `reference`), so it opens there and flips where there isn’t room.',
    'Picking an item closes the menu, then runs its `onSelect`; a disabled one only closes it. ↑ and ↓ move the focus through the items that can be picked.',
    'A phone has no right-click, and iOS fires no `contextmenu` for a held finger, so VueUse’s `onLongPress` opens it too: a touch held still for half a second. A mouse held down is left alone, as that’s a drag.',
    'On a phone (`useNarrowScreen`) it’s the sheet every menu is there (`BaseDropdownMenu`’s `BaseMenuSheet`): the same items in rows big enough for a finger, without the keys.',
    'Reka UI’s context menu wraps the element it’s for. This listens on one that’s already there, like a canvas, and decides per click.',
  ],
  tryIt: 'Right-click a card, or hold one on a phone. ↑ and ↓ move through the menu.',
  usage: `<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { ContextMenu, type ContextMenuItem } from '@munsonlabs/pegboard'

const board = useTemplateRef<HTMLElement>('board')
const items: ContextMenuItem[][] = [
  [{ label: 'Duplicate', icon: 'i-lucide-copy', kbds: ['meta', 'd'], onSelect: () => console.log('Duplicated') }],
  [{ label: 'Delete', icon: 'i-lucide-x', color: 'error', onSelect: () => console.log('Deleted') }],
]
</script>

<template>
  <div ref="board" style="height: 12rem">Right-click here</div>
  <ContextMenu :target="board" :items="items" />
</template>`,
}
