<script setup lang="ts">
import { BaseButton, BaseInput } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="sheet-preview">
    <div class="sheet-preview-page" />
    <div class="sheet-preview-sheet">
      <span class="sheet-preview-handle" />
      <h4 class="sheet-preview-title">Share the page</h4>
      <p class="sheet-preview-text">Anyone with the link can see it.</p>
      <BaseInput model-value="https://example.com/pages/home" aria-label="Link" readonly class="sheet-preview-link" />
      <BaseButton label="Done" color="neutral" block />
    </div>
  </div>
</template>

<style scoped>
.sheet-preview {
  position: relative;
  display: grid;
  align-items: end;
  width: 15rem;
  height: 17rem;
  overflow: hidden;
  border-radius: var(--editor-radius-surface) var(--editor-radius-surface) 0 0;
  background: var(--editor-surface);
  box-shadow: 0 0 0 1px var(--editor-border);
}
.sheet-preview-page {
  position: absolute;
  inset: 0;
  background: var(--editor-field);
  opacity: 0.6;
}
.sheet-preview-sheet {
  position: relative;
  display: grid;
  gap: 0.5rem;
  padding: 0.5rem 1rem 1rem;
  border-radius: var(--editor-radius-surface) var(--editor-radius-surface) 0 0;
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow-lg);
}
.sheet-preview-handle {
  justify-self: center;
  width: 2.5rem;
  height: 0.25rem;
  margin-block-end: 0.25rem;
  border-radius: 9999px;
  background: var(--editor-border-strong);
}
.sheet-preview-title {
  font-size: 0.9375rem;
  font-weight: 600;
}
.sheet-preview-text {
  font-size: 0.75rem;
  color: var(--editor-text-muted);
}
.sheet-preview-link {
  width: 100%;
}
</style>
