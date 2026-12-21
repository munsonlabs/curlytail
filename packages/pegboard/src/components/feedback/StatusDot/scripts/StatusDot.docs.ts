import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A small round dot saying how something is: live, waiting, failed, a preview, off. Its words go in its slot, after it on the line; beside words, it’s decorative; alone, its `label` says it.',
  props: {
    color: 'What it says: `success` live or on, `warning` waiting, `error` failed, `primary` a preview, `neutral` off (the default), `info`.',
    halo: 'A soft ring of its colour round it, for the one that matters most (what’s live).',
    pulse: 'A ring breathing out from it, for what’s happening now; still for a reader who’s asked for less motion.',
    label: 'What a screen reader says for it, when no words beside it say the same; without one, it’s hidden from them.',
    ui: 'Classes for its parts: `root` the dot, `labelled` the dot and its words together.',
  },
  slots: {
    default:
      'Its words, after it on the same line: `Live`, `r12`. Given, the dot and its words are one inline part, the dot hidden from a screen reader as the words say it.',
  },
  cssVariables: {
    '--status-dot-size': 'Its width and height: 6px.',
    '--status-dot-halo': 'How far its halo reaches: 3px.',
    '--status-dot-gap': 'The room between it and its words: 6px.',
  },
  howItWorks: ['Its colour is the token for it (`--editor-success`, …); `neutral` is the stronger hairline’s grey, as something switched off is.'],
  tryIt: 'Compare a halo with a pulse; turn on less motion in the system’s settings and the pulse stops.',
  usage: `<script setup lang="ts">
import { StatusDot } from '@curlytail/pegboard'
</script>

<template>
  <StatusDot color="success" halo>Live</StatusDot>
  <StatusDot color="error" label="Failed" />
</template>`,
}
