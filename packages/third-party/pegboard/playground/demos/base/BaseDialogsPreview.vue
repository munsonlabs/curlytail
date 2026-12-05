<script setup lang="ts">
import { BaseButton, EditorSurface } from '@munsonlabs/pegboard'
</script>

<template>
  <EditorSurface float class="dialogs-preview">
    <div class="dialogs-preview-head">
      <h4 class="dialogs-preview-title">Publish the page</h4>
      <p class="dialogs-preview-text">Readers see it at once.</p>
    </div>
    <p class="dialogs-preview-body">Everything saved goes live.</p>
    <div class="dialogs-preview-foot">
      <BaseButton label="Cancel" color="neutral" variant="ghost" />
      <BaseButton label="Publish" color="neutral" />
    </div>
  </EditorSurface>
</template>

<style scoped>
.dialogs-preview {
  display: grid;
  gap: 1rem;
  width: 22rem;
  padding: 1.25rem;
}
.dialogs-preview-head {
  display: grid;
  gap: 0.25rem;
}
.dialogs-preview-title {
  font-size: 1rem;
  font-weight: 600;
}
.dialogs-preview-text,
.dialogs-preview-body {
  font-size: 0.8125rem;
  color: var(--editor-text-muted);
}
.dialogs-preview-foot {
  display: flex;
  justify-content: end;
  gap: 0.5rem;
}
</style>
