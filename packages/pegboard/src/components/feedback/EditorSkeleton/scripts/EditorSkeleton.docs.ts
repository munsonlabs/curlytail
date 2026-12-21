import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "An editor's shape while it loads: its canvas at once, so there's no flash of another page, and its bars and what it edits (its `#body`) only once the wait is long enough to notice: a quick load goes straight in. The top bar has the app's `#mark` and `name`, and `actions` icons and a button at its end; the bottom one `tools` icons. One drawn straight after another goes away shows at once, carrying on its wait.",
  props: {
    name: "What's open, in the top bar: a document's or a library's name.",
    tools: 'How many icons the bottom toolbar has; none, and there is no bottom toolbar.',
    actions: 'How many icons the top right bar has, before its button.',
    label: 'What it says to a screen reader while it waits: the `skeletonLabel` label unless said.',
    following: 'Shows its bars at once, as one following another does: a page changed to in the app, already waited on.',
  },
  slots: {
    mark: 'The app’s mark, first in the top bar.',
    body: 'What it edits, on the stage under the bars, centred unless it stretches itself: drawn with `BaseSkeleton`s, each a bone as its bars’ are.',
  },
  howItWorks: [
    'It sets `BaseSkeleton`’s `--base-skeleton-background`, `-radius` and `-animation` on everything inside it, so a skeleton in its `#body` is round and shimmers as its bars’ bones do; a class on one (a picture’s corners) still wins.',
  ],
  tryIt: 'Switch between the shapes. In Failed, press Try again: it’s busy until the retry settles.',
  usage: `<script setup lang="ts">
import { BaseSkeleton, EditorSkeleton } from '@curlytail/pegboard'
</script>

<template>
  <EditorSkeleton name="Home page" label="Opening Home page…">
    <template #body>
      <div class="page-skeleton">
        <BaseSkeleton class="page-skeleton-picture" />
        <BaseSkeleton class="page-skeleton-line" />
      </div>
    </template>
  </EditorSkeleton>
</template>

<style scoped>
.page-skeleton {
  display: grid;
  gap: 0.625rem;
  width: 20rem;
}
.page-skeleton-picture {
  height: 11rem;
  border-radius: 0.5rem;
}
.page-skeleton-line {
  height: 0.75rem;
}
</style>`,
}
