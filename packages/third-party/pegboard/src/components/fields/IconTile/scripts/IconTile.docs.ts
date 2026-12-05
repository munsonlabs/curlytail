import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "An icon where icons are picked: drawn large, with its name under it, and a dot in the corner when it's marked. A button, what a click does the caller's. It draws `icon` (or `name`) with `BaseIcon`; its `#glyph` slot (`{ icon }`, its name) draws it any other way (an icon set of your own, an SVG).",
  props: {
    name: "The icon's name, under it and in its tip.",
    icon: "What `BaseIcon` draws (`i-lucide-house`), when that isn't `name`.",
    mark: "A dot in the corner, in one of the editor's colours (`primary`, `info`, `warning`…): something to know about it.",
    markLabel: 'What the dot means, for a screen reader (`Your own`).',
    selected: "Marks it as the icon that's picked (`data-selected`).",
    ui: 'Classes for its parts: `root`, `glyph`, `name`, `mark`.',
  },
  usage: `<script setup lang="ts">
import { IconTile } from '@munsonlabs/pegboard'
</script>

<template>
  <IconTile name="star" selected />
</template>`,
}
