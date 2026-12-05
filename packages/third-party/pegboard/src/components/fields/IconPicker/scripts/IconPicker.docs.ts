import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "An icon's name, picked from `icons` (names, or `{ name, tags, mark, markLabel }`) searched by name and tag: a button showing the one picked, opening a grid of them. With `typedName`, a name that matches it can be typed in too, for icons that can't all be listed. Each is drawn with `BaseIcon`, or by its `#glyph` slot (`{ icon }`, the name) for icons drawn another way. On a phone, the grid comes up in a sheet instead. Anything else given goes on its button.",
  props: {
    icons: "The icons to pick from, the ones that matter most first: names, or `{ name, tags?, mark?, markLabel? }` (`IconTile`'s mark).",
    label: 'Names the button for a screen reader, and the sheet it opens on a phone; the `iconPicker` label otherwise.',
    placeholder: "What the button shows when nothing's picked: the icon used then, say.",
    searchPlaceholder: "What the search says before anything's typed; the `iconPickerSearch` label otherwise.",
    typedName: "Names that may be typed in though they aren't listed (`/^[a-z0-9]+(-[a-z0-9]+)*$/`); none when left out.",
    limit: 'The most the grid shows at once: a search finds the rest.',
    loading: 'Says the icons are still coming, while none are found.',
    loadingLabel: "What it says while they're coming; the `iconPickerLoading` label otherwise.",
    note: 'A line beneath the grid, saying where the icons come from, say.',
    ui: 'Classes for its parts: `root` the button, `glyph`, `name`, `trailingIcon`, `content` around the grid in its popover, `list`, `search`, `typed` (the name typed, to use), `grid`, `item` (each `IconTile`), `note`.',
  },
  models: { modelValue: 'The icon picked: its name.', open: 'Whether its popover (or sheet) is open.' },
  cssVariables: {
    '--icon-picker-height': 'The button’s height.',
    '--icon-picker-radius': 'Its corners.',
    '--icon-picker-background': 'Its background.',
    '--icon-picker-hover-background': 'Its background while it’s hovered.',
    '--icon-picker-content-width': 'How wide its popover is.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { IconPicker } from '@munsonlabs/pegboard'

const icon = ref('star')
const icons = [
  { name: 'star', tags: ['favourite'] },
  { name: 'house', tags: ['home'] },
  { name: 'heart', tags: ['like', 'love'] },
]
</script>

<template>
  <IconPicker v-model="icon" :icons="icons" label="Icon" />
</template>`,
}
