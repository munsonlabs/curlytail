import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "Every command, searched (⌘K, say): a command palette in a dialog, `groups` as it takes them (`{ id, label, items: [{ label, icon, kbds, suffix, disabled, onSelect }] }`). A command runs once the palette has closed, so what it opens keeps the focus. An item naming its shortcut's `id` as `shortcut` shows the keys the person gave it, if they gave it others (`ShortcutsSheet` with `rebindable`).",
  props: {
    groups: 'The commands, in groups of `{ id, label, items }`, each item `{ label, icon, kbds, shortcut?, onSelect }`.',
    placeholder: "What the search field says while it's empty; the `commandPalettePlaceholder` label otherwise.",
    bindings: "Where the keys a person gave shortcuts are kept: the page's own `useKeyBindings()` unless it's given another.",
  },
  cssVariables: {
    '--command-palette-width': 'How wide its dialog is (set where the dialogs open, `.editor-app` say, since it opens there).',
  },
  howItWorks: [
    'It’s `BaseCommandPalette` inside a `BaseModal`. The part it adds is when a command runs.',
    'Picking a command doesn’t run it. `closeThenRun` wraps every item’s `onSelect` so it only remembers the command and closes the palette.',
    'Closing hands the focus back to the page. If the command opens a popover, that focus change would close it straight away.',
    'So the command runs in the dialog’s `onCloseAutoFocus`: once the palette has gone, with that focus hand-back cancelled (`preventDefault`). What it opens keeps the focus.',
  ],
  tryIt: 'Press ⌘K, or open it with the button.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, CommandPalette, useShortcuts, type PaletteGroup } from '@munsonlabs/pegboard'

const open = ref(false)
useShortcuts([{ keys: ['meta', 'k'], run: () => (open.value = !open.value), whileTyping: true }])
const groups: PaletteGroup[] = [
  {
    id: 'commands',
    label: 'Commands',
    items: [{ label: 'New page…', icon: 'i-lucide-plus', onSelect: () => console.log('New page') }],
  },
]
</script>

<template>
  <BaseButton label="Search" icon="i-lucide-search" color="neutral" variant="outline" @click="open = true" />
  <CommandPalette v-model:open="open" :groups="groups" />
</template>`,
}
