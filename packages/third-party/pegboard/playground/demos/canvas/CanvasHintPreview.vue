<script setup lang="ts">
import { BaseButton, CanvasHint } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="canvas-hint-preview">
    <CanvasHint tone="warning">
      <span>Editing <strong>Compact</strong>: changes go to its overrides.</span>
      <template #actions>
        <BaseButton label="Back to base" size="sm" color="warning" variant="soft" />
      </template>
    </CanvasHint>
    <div class="canvas-hint-preview-widget">A widget on the canvas</div>
  </div>
</template>

<style scoped>
.canvas-hint-preview {
  position: relative;
  display: grid;
  place-items: center;
  width: 32rem;
  height: 15rem;
  padding-top: 3rem;
  border-radius: var(--editor-radius-card);
  box-shadow: inset 0 0 0 1px var(--editor-border);
}
.canvas-hint-preview :deep(.canvas-hint) {
  top: 1rem;
}
.canvas-hint-preview-widget {
  padding: 1.5rem;
  border-radius: var(--editor-radius-card);
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow);
}
</style>
