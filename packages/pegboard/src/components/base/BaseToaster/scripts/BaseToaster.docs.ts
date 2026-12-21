import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Where the page’s toasts show (`useToaster`’s, and so `useNotify`’s): Reka UI’s toasts, stacked at an edge, each closing itself after a while. One fades in a step from its edge, so its actions take a click from its first frame; those already there move up to make room, and one closing or swiped away slides off. `BaseApp` draws one.',
  props: {
    position:
      'Which corner or edge they stack at: `start` and `end` as the line of text runs, the left and right left to right, the other way round right to left.',
    duration: 'How long one stays, in milliseconds, unless it says.',
    max: 'How many show at once; the oldest goes first.',
    label: 'What a screen reader calls each: the `toast` label unless said.',
    ui: 'Classes for its parts: `viewport`, where they stack, and each toast’s `root`, `icon`, `wrapper`, `title`, `description`, `actions`, `close`.',
  },
  cssVariables: {
    '--base-toaster-width': 'How wide the toasts are at most.',
    '--base-toaster-gap': 'The gap between one toast and the next.',
    '--base-toast-radius': 'A toast’s corners.',
  },
  slots: { default: 'The page, inside the toasts’ provider.' },
  usage: `<script setup lang="ts">
import { BaseButton, useToaster } from '@curlytail/pegboard'

// BaseApp draws the toaster: inside it, any part adds a toast.
const toaster = useToaster()
const published = () => toaster.add({ title: 'Published', icon: 'i-lucide-check' })
</script>

<template>
  <BaseButton label="Publish" @click="published" />
</template>`,
}
