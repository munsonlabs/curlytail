import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A control that’s off, saying why: with a `reason`, its slot is given `off` to disable itself by, and pointing at it or tabbing to it shows the reason in a tooltip. With none, the slot is drawn as it is, `off` false.',
  props: {
    reason: 'Why it’s off, in a sentence; with none, it’s on.',
  },
  slots: { default: 'The control, given `{ off }` to disable itself by.' },
  howItWorks: [
    'A disabled button hears no pointer and takes no focus, so a tooltip on it would never open: the reason is on a wrapper round it instead, which can be focused.',
    'The wrapper’s `aria-description` is the reason, so a screen reader says it too.',
  ],
  tryIt: 'Point at Publish, or tab to it.',
  usage: `<script setup lang="ts">
import { BaseButton, DisabledReason } from '@curlytail/pegboard'
</script>

<template>
  <DisabledReason v-slot="{ off }" reason="Only a publisher can do this: you’re an editor.">
    <BaseButton label="Publish" icon="i-lucide-upload" :disabled="off" />
  </DisabledReason>
</template>`,
}
