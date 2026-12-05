import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'A key to press, as a keyboard shows it: `meta` is ⌘ on a Mac and Ctrl elsewhere, `shift` ⇧, `enter` ↵.',
  props: {
    value: 'The key, by its name as a shortcut writes it (`meta`, `shift`, `k`), or as it’s drawn (`⌘`).',
    size: 'How big an `outline` one is drawn.',
    variant:
      '`outline` a key with a hairline round it; `soft` a small grey one in the font of code, beside a hint or in a menu; `tint` the same in a tint of white, on a coloured button.',
  },
  cssVariables: {
    '--base-kbd-height': 'Its height, and its least width.',
    '--base-kbd-min-width': 'Its least width, when it’s not its height.',
    '--base-kbd-padding-inline': 'Its padding at the sides.',
    '--base-kbd-radius': 'Its corners.',
    '--base-kbd-background': 'Its background.',
    '--base-kbd-color': 'Its text’s colour.',
    '--base-kbd-ring': 'The hairline round it, as a `box-shadow` (`none` for none).',
    '--base-kbd-font-family': 'Its font.',
    '--base-kbd-font-size': 'Its text’s size.',
    '--base-kbd-font-weight': 'Its text’s weight.',
    '--base-kbd-line-height': 'Its line’s height.',
  },
  slots: { default: 'In place of the key.' },
  usage: `<script setup lang="ts">
import { BaseKbd } from '@munsonlabs/pegboard'
</script>

<template>
  <p>Search with <BaseKbd value="meta" /> <BaseKbd value="k" /></p>
</template>`,
}
