import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Commands searched as they’re typed, near matches too, in groups (`{ id, label, items: [{ label, suffix, description, icon, chip, kbds, active, disabled, onSelect }] }`): Reka UI’s listbox, with Fuse’s search.',
  props: {
    groups: 'The commands, in groups, each with an `id`.',
    placeholder: 'What the search field says while it’s empty: the `paletteSearch` label unless said.',
    icon: 'The search field’s icon.',
    autofocus: 'Focuses the search field once it’s drawn.',
    limit: 'How many of a group’s commands it shows at most.',
    empty: 'What it says when nothing matches: the `paletteEmpty` label unless said.',
    label: 'What a screen reader calls its list: the `palette` label unless said.',
    ui: 'Classes for its parts: `root`, `input`, `content`, `viewport`, `group`, `label`, `empty`, `item`, `itemLeadingIcon`, `itemLeadingChip`, `itemWrapper`, `itemLabel`, `itemLabelBase`, `itemLabelSuffix`, `itemDescription`, `itemTrailing`, `itemTrailingKbds`, `itemTrailingIcon`, `footer`.',
  },
  cssVariables: {
    '--base-palette-input-height': 'Its search field’s height.',
  },
  models: { searchTerm: 'What’s typed.' },
  slots: {
    'item-trailing': 'After a command, in place of its keys, given its `item`.',
    empty: 'In place of what it says when nothing matches, given the `searchTerm`.',
    footer: 'Under the commands.',
  },
  howItWorks: [
    'Typing searches every command’s label, description and suffix (Fuse, close matches anywhere in them), marks what matched, and groups what it finds in the order of each group’s best.',
    '↑ and ↓ move through the commands from the field, Enter runs the one highlighted: Reka UI’s listbox, so a screen reader hears each.',
    'A command that’s `active` is marked as the one in use; one with a `chip` has a dot in its colour, on its icon’s corner when it has one.',
  ],
  usage: `<script setup lang="ts">
import { BaseCommandPalette, type BasePaletteGroup } from '@curlytail/pegboard'

const groups: BasePaletteGroup[] = [
  {
    id: 'commands',
    label: 'Commands',
    items: [
      { label: 'Undo', icon: 'i-lucide-undo-2', kbds: ['meta', 'z'], onSelect: () => console.log('Undone') },
      { label: 'Publish', icon: 'i-lucide-upload', onSelect: () => console.log('Published') },
    ],
  },
]
</script>

<template>
  <BaseCommandPalette :groups="groups" placeholder="Search commands" />
</template>`,
}
