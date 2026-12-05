import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A small round dot saying how something is: live, waiting, failed, a preview, off. Beside words that say it too, it’s decorative; alone, its `label` says it.',
  props: {
    color: 'What it says: `success` live or on, `warning` waiting, `error` failed, `primary` a preview, `neutral` off (the default), `info`.',
    halo: 'A soft ring of its colour round it, for the one that matters most (what’s live).',
    pulse: 'A ring breathing out from it, for what’s happening now; still for a reader who’s asked for less motion.',
    label: 'What a screen reader says for it, when no words beside it say the same; without one, it’s hidden from them.',
    ui: 'Classes for its parts: `root` the dot.',
  },
  cssVariables: {
    '--status-dot-size': 'Its width and height: 6px.',
    '--status-dot-halo': 'How far its halo reaches: 3px.',
  },
  howItWorks: ['Its colour is the token for it (`--editor-success`, …); `neutral` is the stronger hairline’s grey, as something switched off is.'],
  tryIt: 'Compare a halo with a pulse; turn on less motion in the system’s settings and the pulse stops.',
  usage: `<script setup lang="ts">
import { StatusDot } from '@munsonlabs/pegboard'
</script>

<template>
  <StatusDot color="success" halo label="Live" />
</template>`,
}
