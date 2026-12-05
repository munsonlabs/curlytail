import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "An editor's shape while it loads: its canvas at once, so there's no flash of another page, and its bars and what it edits (one card in the middle, or a grid of them) only once the wait is long enough to notice: a quick load goes straight in. The top bar has the app's `#mark` and `name`; the bottom one `tools` icons. One drawn straight after another goes away shows at once, carrying on its wait.",
  props: {
    name: "What's open, in the top bar: a document's or a library's name.",
    layout: "What the canvas holds: one `card`, or a `grid` of them, as a page's slots.",
    tools: 'How many icons the bottom toolbar has.',
    actions: 'How many icons the top right bar has, before its button.',
    label: 'What it says to a screen reader while it waits: the `skeletonLabel` label unless said.',
    following: 'Shows its bars at once, as one following another does: a page changed to in the app, already waited on.',
  },
  slots: { mark: 'The app’s mark, first in the top bar.' },
  tryIt: 'Switch between the shapes. In Failed, press Try again: it’s busy until the retry settles.',
  usage: `<script setup lang="ts">
import { EditorSkeleton } from '@curlytail/pegboard'
</script>

<template>
  <EditorSkeleton name="Home page" label="Opening Home page…" />
</template>`,
}
