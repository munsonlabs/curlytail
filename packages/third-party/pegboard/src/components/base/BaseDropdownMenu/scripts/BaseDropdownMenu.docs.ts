import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A menu opened by its trigger: Reka UI’s dropdown menu, its items (`{ label, description, icon, avatar, kbds, color, disabled, type, checked, children, to, target, onSelect }`), in groups with a line between. On a phone, it’s a sheet of the same items.',
  props: {
    items:
      "Its items: one list, or a list of groups. `type: 'checkbox'` ticks one that’s `checked`, and a group's `type: 'radio'` items are one choice, the `checked` one ticked; `children` opens a submenu; `to` makes one a link, marked while the page is there; `avatar` (a `BaseAvatar`'s props) draws a picture in front instead of the `icon`.",
    title:
      'What the sheet it is on a phone says at its top, and its menu’s name: its trigger’s `aria-label` or words unless said, or the `menu` label.',
    sheet:
      "Where it's a sheet from the bottom: `narrow`, on a phone (the default), or `never`, for a small picker in a form that should stay a dropdown.",
    content:
      'Where it sits: `side` (below, unless said), `align`, `sideOffset`, `collisionPadding`; and anything else Reka UI’s `DropdownMenuContent` takes.',
    modal: 'Keeps the page behind it from being used while it’s open.',
    disabled: 'Opens never.',
    portal: 'Drawn over everything, at the end of `BaseApp` (of the page, outside one).',
    ui: 'Classes for its parts: `content` the dropdown (its size there never reaches the phone’s sheet), `sheet` the phone’s sheet, `viewport`, `group`, `label`, `separator`, `item`, and an item’s `itemLeadingIcon`, `itemLeadingAvatar`, `itemWrapper`, `itemLabel`, `itemDescription`, `itemTrailing`, `itemTrailingIcon`, `itemTrailingKbds`.',
  },
  cssVariables: {
    '--base-menu-min-width': 'How wide it is at least.',
    '--base-menu-padding': 'Its padding, round its groups.',
    '--base-menu-radius': 'Its corners.',
    '--base-menu-font-size': 'Its items’ size.',
    '--base-menu-item-height': 'An item’s height.',
    '--base-menu-item-padding-inline': 'An item’s padding at the sides.',
    '--base-menu-item-radius': 'The corners an item is lit with, pointed at or open.',
  },
  models: { open: 'Whether it’s open.' },
  slots: { default: 'Its trigger: the element that opens it.' },
  howItWorks: [
    'Picking an item runs its `onSelect` and closes the menu (`event.preventDefault()` in it keeps the menu open).',
    'Arrows move between the items, letters jump to one, → opens a submenu and ← or Escape closes it: all Reka UI’s.',
    'An item’s keys show on a screen 64rem wide or more.',
    'On a phone (`useNarrowScreen`), its trigger opens an `EditorSheet` instead (`BaseMenuSheet`), as every menu there does: the same items in rows big enough for a finger, a submenu’s after its name, the checked ticked. Its first item is focused, ↑ ↓ Home and End move through them, picking one runs its `onSelect` and closes it (unless that cancels the event), and the focus goes back to the trigger.',
  ],
  usage: `<script setup lang="ts">
import { BaseButton, BaseDropdownMenu, type BaseMenuItems } from '@munsonlabs/pegboard'

const items: BaseMenuItems = [
  [
    { label: 'Duplicate', icon: 'i-lucide-copy', kbds: ['meta', 'd'], onSelect: () => console.log('Duplicated') },
    { label: 'Rename' },
  ],
  [{ label: 'Delete', icon: 'i-lucide-x', color: 'error' }],
]
</script>

<template>
  <BaseDropdownMenu :items="items">
    <BaseButton label="Actions" color="neutral" variant="outline" trailing-icon="i-lucide-chevron-down" />
  </BaseDropdownMenu>
</template>`,
}
