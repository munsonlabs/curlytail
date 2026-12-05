import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A line of small, quiet words under or beside what it’s about: what a box holds, where something came from, a footnote. Muted, 12px; an icon before it if it’s given one.',
  props: {
    text: 'What it says, when the default slot doesn’t.',
    icon: 'An icon before its words, dimmed.',
    as: 'The element it’s drawn as: a `p`, or a `figcaption` under a figure, a `span` in a line.',
    size: 'Its words’ size, by the size scale: `xs` and `sm` 12px, `md` and `lg` 14px, `xl` 16px.',
    ui: 'Classes for its parts: `base` the line, `icon` its icon, `text` its words.',
  },
  slots: { default: 'Its words, in place of `text`: a link or a code in them, say.' },
  cssVariables: {
    '--base-caption-color': 'Its words’ colour: the muted grey.',
    '--base-caption-font-size': 'Its words’ size, whatever its `size`.',
    '--base-caption-line-height': 'Its line’s height, whatever its `size`.',
    '--base-caption-gap': 'The room between its icon and its words.',
  },
  howItWorks: [
    'Its words are `--editor-text-muted`, 4.5:1 on the surfaces and fields, as every word pegboard draws is; its icon the dimmed grey, as an icon is.',
    'It isn’t a field’s description (`BaseFormField`’s) or a note that stands out (`BaseAlert`): it says something about a part of the page, and nothing reads it as the part’s name.',
  ],
  tryIt: 'Give one a long sentence in a narrow box: it wraps under its own words, its icon staying at the first line.',
  usage: `<script setup lang="ts">
import { BaseCaption } from '@curlytail/pegboard'
</script>

<template>
  <BaseCaption icon="i-lucide-globe" text="Its widgets as published, read fresh." />
</template>`,
}
