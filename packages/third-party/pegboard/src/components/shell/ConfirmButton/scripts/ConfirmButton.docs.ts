import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A button that asks before it acts, for what's hard to take back: the first click turns `label` into `question` (and the button `color`), the second emits `confirm`. Left alone, it stops asking. Anything else is the button's own.",
  props: {
    label: "What the button says before it's clicked.",
    question: 'What it asks after the first click; the label as a question (`confirmButtonQuestion`) when left out.',
    icon: "The button's icon.",
    color: "The button's colour while it asks.",
    wait: 'How long it keeps asking before it stops, in milliseconds.',
  },
  howItWorks: [
    'All of it is `useConfirmTwice(act)`: a ref, `asking`, and one function, `ask`.',
    'The first `ask()` sets `asking` and starts a timer. The button reads `asking` to show the question and the warning colour.',
    'A second `ask()` before the timer ends clears it and runs `act`. If the timer ends first, `asking` goes back to false.',
    'The timer is cleared when the component goes away (`onScopeDispose`), so a button that’s gone never flips back later.',
  ],
  tryIt: 'Click once to be asked, again to do it. Or wait, and it stops asking.',
  usage: `<script setup lang="ts">
import { ConfirmButton } from '@munsonlabs/pegboard'

const remove = () => console.log('Deleted')
</script>

<template>
  <ConfirmButton label="Delete" question="Delete it?" icon="i-lucide-x" @confirm="remove" />
</template>`,
}
