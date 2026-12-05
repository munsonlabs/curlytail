import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Words a screen reader says and the page doesn’t show: what a dot, a colour or an icon alone says to the eye, said in words, in its place in the line.',
  props: {
    as: 'The element it’s drawn as: a `span` in a line, a `div` round a block.',
  },
  slots: { default: 'The words.' },
  howItWorks: [
    'Reka UI’s `VisuallyHidden`: the words are clipped to nothing and taken out of the layout, not hidden, so a screen reader reads them where they are, with the words round them, and a search of the page finds them.',
    'Where a part says the same in words it hides (a dot beside “Online”), it’s for what the words don’t say; a part that names itself has a `label` or an `aria-label` instead.',
  ],
  tryIt: 'Turn on a screen reader and read the line: the hidden sentence follows the word it’s about.',
  usage: `<script setup lang="ts">
import { BaseVisuallyHidden, StatusDot } from '@curlytail/pegboard'
</script>

<template>
  <p>
    <StatusDot color="success" />
    Online
    <BaseVisuallyHidden>: the server and its storage answer.</BaseVisuallyHidden>
  </p>
</template>`,
}
