import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'What’s been asked of the AI and how each went, newest at the bottom: each request as a bubble, and its answer beside the AI’s orb, what it was and how long it took (ticking while it thinks), its steps as they go, and a note on what it did or why it couldn’t.',
  props: {
    entries:
      'The requests, oldest first: each `{ id, prompt, status, at, endedAt?, label?, steps?, note?, summary?, image? }`. `status` is `running`, `done`, `failed` or `stopped`; a step is `{ label, state, detail?, live? }`, `state` `active`, `done` or `failed`, and `live` what it says while it’s active.',
    label: 'What a screen reader calls it: “Conversation” unless this says otherwise.',
    ui: 'Classes for its parts: `root`, `entry`, `ask`, `answer`, `meta`, `steps`, `step`, `note`.',
  },
  slots: {
    entry:
      'Under an answer’s note, given `{ entry }`, typed as the entries passed, with any fields of their own: what can be done with it (Keep, Discard), or what it found missing.',
  },
  howItWorks: [
    'A log to a screen reader, so what comes in is said as it comes.',
    'It scrolls to the newest as each step comes in: give it a height (or a parent that stops it growing) to scroll in.',
    'Only the newest running request ticks; each done one says how long it took.',
  ],
  usage: `<script setup lang="ts">
import { BaseButton, PromptThread, type PromptThreadEntry } from '@curlytail/pegboard'

const entries: PromptThreadEntry[] = [{ id: 1, prompt: 'A compact version', status: 'done', at: 0, endedAt: 12_000, label: 'Changing Card', note: 'Made it compact.' }]
</script>

<template>
  <PromptThread :entries="entries">
    <template #entry="{ entry }">
      <BaseButton v-if="entry.status === 'done'" label="Keep" size="sm" color="neutral" />
    </template>
  </PromptThread>
</template>`,
}
