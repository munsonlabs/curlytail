import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'The AI, there with you: a ring in its teal turning slowly beside what it says, and quickly while it thinks. Beside a thread’s answers, a request’s heading.',
  props: {
    thinking: 'Whether it’s working on something now: it turns quickly till it’s done.',
    ui: 'Classes for its parts: `root` the ring.',
  },
  cssVariables: { '--ai-orb-size': 'Its width and height: 18px.' },
  howItWorks: [
    'A conic gradient in the AI’s colour, cut to a ring by a mask, so it sits on any surface.',
    'Hidden from a screen reader: the words beside it say what the AI is doing.',
  ],
  usage: `<script setup lang="ts">
import { AiOrb } from '@curlytail/pegboard'
</script>

<template>
  <p><AiOrb thinking /> Asking the AI…</p>
</template>`,
}
