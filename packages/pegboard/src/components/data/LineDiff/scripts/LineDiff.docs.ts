import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Two texts line by line, the second against the first: each line gone (−, in red), each new (+, in green), and what’s the same between them folded to a few lines either side of each change. A version against the draft, say.',
  props: {
    before: 'The text as it was: a version, as JSON.',
    after: 'The text as it is now.',
    context: 'How many unchanged lines show either side of a change; more are folded, saying how many. 3 by default.',
    label: 'What the changes are called, for a screen reader; the `lineDiff` label otherwise.',
    ui: 'Classes for its parts: `root`, `line` (each, its `data-kind` `same`, `added`, `removed` or `folded`), `sign`, `text`, `folded`, `same` (said when nothing changed).',
  },
  howItWorks: [
    'Lines are matched by the longest run both texts share, so a line moved is gone in one place and new in another.',
    'A line gone is a `<del>` and one new an `<ins>`, so a screen reader can say which; the − and + beside them are only drawn.',
    'With nothing changed, it says so in a sentence (the `lineDiffSame` label) in place of the lines.',
  ],
  tryIt: 'Change one value deep in a long text: only the lines round it show, the rest folded.',
  usage: `<script setup lang="ts">
import { LineDiff } from '@curlytail/pegboard'

const before = JSON.stringify({ title: 'Harbour reopens', readers: 4200 }, null, 2)
const after = JSON.stringify({ title: 'Harbour reopens after storm', readers: 4200 }, null, 2)
</script>

<template>
  <LineDiff :before="before" :after="after" />
</template>`,
}
