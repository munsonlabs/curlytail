import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'An app’s mark and name, as the first thing in its top bar: its mark on a 28px square of ink, its name at 12.5px beside it, filling a pill’s height; a link home when it’s given one.',
  props: {
    name: 'The app’s name, beside its mark.',
    icon: 'The mark as an icon, by name, when the `mark` slot doesn’t draw one.',
    href: 'Where it goes, home say: it’s drawn as a link, lit when it’s hovered.',
    as: 'The element it’s drawn as when it isn’t a link: an `h1`, on a page whose name it is.',
    hideName: 'Its name only for a screen reader, in a bar too narrow for it: the mark alone shows.',
    ui: 'Classes for its parts: `root` the row, `mark` round its mark, `name` its name.',
  },
  slots: {
    mark: 'The app’s mark, an `svg` say, drawn 16px in the middle of its square; drawn in `currentColor`, it’s the ink’s text colour, and follows the theme.',
  },
  cssVariables: {
    '--editor-brand-mark-size': 'Its square’s width and height, and so its own height: 28px, a pill’s buttons’.',
    '--editor-brand-mark-radius': 'Its square’s corners: 7px, a pill button’s.',
    '--editor-brand-mark-background': 'Its square’s colour: the ink.',
    '--editor-brand-mark-color': 'The mark’s colour on it: what’s written on ink.',
    '--editor-brand-glyph-size': 'The mark’s own width and height, in its square: 16px.',
    '--editor-brand-gap': 'The room between its square and its name: 10px.',
    '--editor-brand-font-size': 'Its name’s size: 12.5px, a pill’s words’.',
  },
  howItWorks: [
    'Its mark is hidden from a screen reader: the name says it. A link that says more than the name (where it goes) takes its own `aria-label`.',
    'It sits in an `EditorPill` as its buttons do, as tall as they are: its square 4px from the pill’s top, bottom and start, its name 10px from the pill’s end.',
  ],
  tryIt: 'Hover the one that’s a link, and Tab to it; then narrow the bar until only its mark shows.',
  usage: `<script setup lang="ts">
import { EditorBrand, EditorPill } from '@curlytail/pegboard'
</script>

<template>
  <EditorPill>
    <EditorBrand name="Inkwell" href="#/" icon="i-lucide-sparkles" />
  </EditorPill>
</template>`,
}
