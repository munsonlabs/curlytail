import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A button in an `EditorToolbar`, reached with the arrows: an icon named by its `label` (said, and in its tip), or its label written beside it. Clicks and anything else it’s given go to its `BaseButton`.',
  props: {
    label: 'What it does: its accessible name and its tip, and its text with `showLabel`.',
    icon: 'Its icon.',
    showLabel: 'Writes its label beside its icon.',
    tip: 'A tip that says more than its label.',
    kbds: 'The keys that do the same, shown in its tip.',
    disabled: 'Can’t be clicked, and the arrows pass it by.',
  },
  usage: `<script setup lang="ts">
import { EditorToolbar, EditorToolbarButton } from '@munsonlabs/pegboard'

const share = () => console.log('Shared')
</script>

<template>
  <EditorToolbar label="Page">
    <EditorToolbarButton label="Share" icon="i-lucide-upload" show-label @click="share" />
  </EditorToolbar>
</template>`,
}
