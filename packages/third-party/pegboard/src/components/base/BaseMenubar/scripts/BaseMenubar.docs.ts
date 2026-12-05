import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A bar of menus, File, Edit and View as a desktop app has them: Reka UI’s menubar, each menu’s items in `BaseDropdownMenu`’s shape (groups, icons, keys, checkboxes, submenus).',
  props: {
    menus: 'Its menus, each `{ label, items, disabled? }`, `items` as `BaseDropdownMenu` takes them.',
    content: 'Where each menu sits: below its name, at its start, unless said; and anything else Reka UI’s `MenubarContent` takes.',
    loop: 'The arrows go round from the last menu to the first.',
    portal: 'Drawn over everything, at the end of `BaseApp` (of the page, outside one).',
    ui: 'Classes for each menu’s `trigger` on the bar, and for each menu’s parts, as `BaseDropdownMenu`’s `ui` names them.',
  },
  cssVariables: {
    '--base-menubar-gap': 'The gap between the menus’ names.',
    '--base-menubar-trigger-height': 'A menu’s name’s height.',
    '--base-menubar-trigger-padding-inline': 'A menu’s name’s padding at the sides.',
    '--base-menubar-trigger-font-size': 'A menu’s name’s size.',
    '--base-menubar-trigger-radius': 'A menu’s name’s corners.',
    '--base-menu-*': 'Each menu’s, as `BaseDropdownMenu`’s.',
  },
  models: { modelValue: "The open menu’s label, or `''` with none open." },
  howItWorks: [
    'The bar is one stop for Tab; ← and → move along it, and with a menu open, open the next one instead. ↓, Enter or Space open the one focused.',
    'Inside a menu it’s a dropdown menu’s keys: arrows between the items, letters to jump, → into a submenu, Escape out. Once one is open, pointing at another name opens that one: all Reka UI’s.',
    'Picking an item runs its `onSelect` and closes the menu; a checkbox’s `onUpdateChecked` hears it ticked.',
  ],
  tryIt: 'Open File, then use ← and → to go along the menus; tick a View option.',
  usage: `<script setup lang="ts">
import { BaseMenubar, type BaseMenubarMenu } from '@munsonlabs/pegboard'

const menus: BaseMenubarMenu[] = [
  { label: 'File', items: [{ label: 'New page', icon: 'i-lucide-plus', kbds: ['meta', 'n'] }] },
  { label: 'Edit', items: [{ label: 'Undo', icon: 'i-lucide-undo-2', kbds: ['meta', 'z'] }] },
]
</script>

<template>
  <BaseMenubar :menus="menus" />
</template>`,
}
