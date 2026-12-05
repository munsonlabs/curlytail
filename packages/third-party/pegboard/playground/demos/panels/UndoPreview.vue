<script setup lang="ts">
import { BaseButton, EditorPanelHead, EditorPill, EditorSurface, UndoHistory, useHistory } from '@munsonlabs/pegboard'

const history = useHistory()
for (const label of ['Add card 2', 'Add card 3', 'Rename Headline', 'Remove card 3']) history.record(label, { undo: () => {}, redo: () => {} })
history.undo()
</script>

<template>
  <div class="undo-preview">
    <EditorPill>
      <BaseButton icon="i-lucide-undo-2" color="neutral" variant="ghost" aria-label="Undo" />
      <BaseButton icon="i-lucide-redo-2" color="neutral" variant="ghost" aria-label="Redo" />
    </EditorPill>
    <EditorSurface float class="undo-preview-panel">
      <EditorPanelHead icon="i-lucide-history" label="History" />
      <UndoHistory :history="history" :times="false" class="undo-preview-steps" />
    </EditorSurface>
  </div>
</template>

<style scoped>
.undo-preview {
  display: flex;
  align-items: start;
  gap: 1rem;
}
.undo-preview-panel {
  width: 16rem;
}
.undo-preview-steps {
  padding: 0.25rem;
}
</style>
