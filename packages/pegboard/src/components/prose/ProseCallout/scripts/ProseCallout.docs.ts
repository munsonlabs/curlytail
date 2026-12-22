import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A note, a tip, a warning or a danger beside a page’s words, on `BaseAlert`’s subtle look in a colour for each, its words the page’s own. Given `to`, the whole callout is a link.',
  props: {
    kind: '`note` (blue), `tip` (green), `warning` (amber) or `danger` (red).',
    title: 'A title over its words, and its name for a screen reader; without it, its kind’s label names it.',
    icon: 'Another icon than its kind’s.',
    to: 'An address: the callout is a link to it, with an arrow in its corner.',
    ui: 'Classes for its parts: `root`, `arrow`.',
  },
  slots: {
    default: 'What it says.',
  },
  usage: `<script setup lang="ts">
import { ProseCallout } from '@curlytail/pegboard'
</script>

<template>
  <ProseCallout kind="tip"><p>Save often: every save can be undone.</p></ProseCallout>
</template>`,
}
