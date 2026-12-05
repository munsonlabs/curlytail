import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'An icon by its name, written as a class (`i-lucide-undo-2`) or with a colon (`lucide:undo-2`), 1em square in the colour of its text.',
  props: { name: 'The icon: `i-<library>-<icon>`, or `<library>:<icon>`.' },
  howItWorks: [
    'It draws the icon `@munsonlabs/sigil`’s registry has by that name, as an `<svg>` of its own, and draws it again when the registry changes it.',
    'Pegboard’s own Lucide icons are bundled as SVG in its `lucide` library, answered at once, so they’re there on the first frame, with no network.',
    'An app registers a library of its own with sigil’s `register`, adds Lucide icons beside pegboard’s with `addLucideIcons`, and swaps any icon with sigil’s `override`.',
    'A name nobody registered draws an empty square and fetches nothing; `addLucideIcons(lucideFromCdn("0.469.0"))` fetches any Lucide icon from that release on jsDelivr instead, drawing only plain shapes.',
  ],
  usage: `<script setup lang="ts">
import { BaseIcon } from '@curlytail/pegboard'
</script>

<template>
  <BaseIcon name="i-lucide-sparkles" />
</template>`,
}
