import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'What stands on a canvas where something drew nothing, so it can still be seen and picked: a dashed box naming it, and a note saying why it’s empty (`story.image is empty here`). `error` is for one that failed, in the error colour. Its ink is the ink around it, so it reads on a light or a dark frame whatever the page’s scheme.',
  props: {
    label: 'What it stands in for: `Image`, `Video`.',
    note: 'Why there’s nothing there, quieter, under the label.',
    icon: 'An icon before the label.',
    tone: 'How it’s drawn: `neutral`, a dashed outline in the ink around it, or `error`, for one that failed.',
    ui: 'Classes for its parts: `root` the box, `label` its icon and label, `icon` the icon, `note` the note.',
  },
  howItWorks: [
    'It takes the width it’s given and the height of its words, so it holds the place of what it stands in for in a row or a column.',
    'Its colours are mixed from `currentColor`, so on a frame drawn dark on a light page it is dark too.',
  ],
  usage: `<script setup lang="ts">
import { CanvasPlaceholder } from '@curlytail/pegboard'
</script>

<template>
  <CanvasPlaceholder label="Image" note="story.image is empty here" />
</template>`,
}
