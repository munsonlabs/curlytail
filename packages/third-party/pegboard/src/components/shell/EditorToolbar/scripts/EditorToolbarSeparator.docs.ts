import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'A line between two groups of an `EditorToolbar`’s buttons, across the way it runs.',
  usage: `<script setup lang="ts">
import { EditorToolbar, EditorToolbarButton, EditorToolbarSeparator } from '@munsonlabs/pegboard'
</script>

<template>
  <EditorToolbar label="History">
    <EditorToolbarButton label="Undo" icon="i-lucide-undo-2" />
    <EditorToolbarSeparator />
    <EditorToolbarButton label="Redo" icon="i-lucide-redo-2" />
  </EditorToolbar>
</template>`,
}
