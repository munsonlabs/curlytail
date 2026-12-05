<script setup lang="ts">
import { BaseButton, BaseIcon, EditorSurface } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="notify-preview">
    <EditorSurface float class="notify-preview-toast">
      <BaseIcon name="i-lucide-trash-2" class="notify-preview-icon" />
      <span class="notify-preview-text"><strong>Deleted Home</strong>Undo puts it back.</span>
      <BaseButton label="Undo" size="sm" color="neutral" variant="outline" />
    </EditorSurface>
    <EditorSurface float class="notify-preview-toast">
      <BaseIcon name="i-lucide-circle-x" class="notify-preview-icon notify-preview-icon--error" />
      <span class="notify-preview-text"><strong>Not published</strong>The server didn’t answer.</span>
    </EditorSurface>
  </div>
</template>

<style scoped>
.notify-preview {
  display: grid;
  gap: 0.5rem;
  width: 22rem;
}
.notify-preview-toast {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
}
.notify-preview-icon {
  flex: none;
  width: 1.125rem;
  height: 1.125rem;
  color: var(--editor-text-muted);
}
.notify-preview-icon--error {
  color: var(--editor-error);
}
.notify-preview-text {
  display: grid;
  flex: 1;
  font-size: 0.8125rem;
  color: var(--editor-text-muted);
}
.notify-preview-text strong {
  font-weight: 600;
  color: var(--editor-text);
}
</style>
