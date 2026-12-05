import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'The stage, framed: a surface with a head (its name, and its tools in a pill at the end), the dotted stage below it, scrolled when what’s on it is bigger, and a foot if it’s given one. A preview, a demo, a canvas with a title.',
  props: {
    label: 'Its name, in its head, when the `title` slot doesn’t give one.',
    icon: 'An icon before its name.',
    as: 'The element it’s drawn as: a `section` (the default), a `main`.',
    ui: 'Classes for its parts: `root`, `head`, `title`, `icon`, `label`, `tools`, `body` (the stage), `foot`. A scheme (`dark`) on `body` draws the stage in it, whatever the page’s.',
  },
  slots: {
    default: 'What’s on the stage, laid out down it: centre it with `margin: auto`.',
    title: 'The head’s start, in place of its icon and name: a path to it, a heading.',
    tools: 'The head’s end, sized as a pill’s: a width, the theme.',
    foot: 'A line under the stage: what’s drawn, where it came from.',
  },
  cssVariables: {
    '--stage-frame-head-height': 'Its head’s least height: 48px.',
    '--stage-frame-padding': 'The room round what’s on the stage: 40px by 32px, 24px by 16px on a phone.',
  },
  howItWorks: [
    'It’s an `EditorSurface` round a head and an `.editor-stage`: the dots are the stage’s own, and scroll with what’s on it.',
    'Without a name, an icon, a title or tools it has no head: the stage alone, framed.',
  ],
  tryIt: 'Pick the dark scheme in one’s tools: only its stage turns, its head stays in the page’s.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { EditorChoice, StageFrame } from '@curlytail/pegboard'

const scheme = ref('light')
const SCHEMES = [
  { value: 'light', label: 'Light', icon: 'i-lucide-sun' },
  { value: 'dark', label: 'Dark', icon: 'i-lucide-moon' },
]
</script>

<template>
  <StageFrame label="Preview" :ui="{ body: scheme }">
    <template #tools><EditorChoice v-model="scheme" :items="SCHEMES" label="Scheme" /></template>
    <p>What the preview draws.</p>
    <template #foot>Drawn by the card widget</template>
  </StageFrame>
</template>`,
}
