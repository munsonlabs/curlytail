import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "Every shortcut, by what it's for, in a dialog: `groups` of `{ label, items: [{ keys, label, id? }] }` (`shortcutGroups` makes them from what `useShortcuts` hears). A key of `right-click` is written out, not drawn as a key. With `rebindable`, each with an `id` can be given other keys: picked, the next keys pressed are its own (Escape cancels), unless another shortcut has them; kept in this browser, and put back one at a time or all at once.",
  props: {
    groups: 'The shortcuts, in groups of `{ label, items: [{ keys, label, id? }] }`, as `shortcutGroups` makes them.',
    title: "The dialog's title; the `shortcutsSheet` label otherwise.",
    rebindable: 'Lets the person give each shortcut with an `id` other keys.',
    bindings: "Where the keys given are kept: the page's own `useKeyBindings()` unless it's given another.",
    ui: 'Classes for its parts: `content` the dialog, `body` its grid, `group`, `groupLabel`, `item` (each shortcut), `itemLabel`, `itemKeys`, `record` (the button that takes new keys).',
  },
  cssVariables: {
    '--shortcuts-sheet-width': 'How wide its dialog is (set where the dialogs open, `.editor-app` say, since it opens there).',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, shortcutGroups, ShortcutsSheet, useShortcuts } from '@munsonlabs/pegboard'

const open = ref(false)
const shortcuts = [
  { id: 'undo', keys: ['meta', 'z'], label: 'Undo', run: () => console.log('Undone') },
  { id: 'shortcuts', keys: ['?'], label: 'These shortcuts', run: () => (open.value = !open.value) },
]
useShortcuts(shortcuts)
</script>

<template>
  <BaseButton label="Shortcuts" color="neutral" variant="outline" @click="open = true" />
  <ShortcutsSheet v-model:open="open" :groups="shortcutGroups(shortcuts)" />
</template>`,
}
