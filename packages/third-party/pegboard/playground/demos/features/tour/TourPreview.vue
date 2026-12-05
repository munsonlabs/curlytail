<script setup lang="ts">
import { BaseButton, EditorSurface } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="tour-preview">
    <span class="tour-preview-target" />
    <EditorSurface float class="tour-preview-card">
      <span class="tour-preview-step">2 of 3</span>
      <h4 class="tour-preview-title">The demo</h4>
      <p class="tour-preview-body">The part itself, working.</p>
      <div class="tour-preview-foot">
        <BaseButton label="Back" size="sm" color="neutral" variant="ghost" />
        <BaseButton label="Next" size="sm" color="neutral" />
      </div>
    </EditorSurface>
  </div>
</template>

<style scoped>
.tour-preview {
  display: grid;
  justify-items: center;
  gap: 0.75rem;
}
.tour-preview-target {
  width: 16rem;
  height: 4rem;
  border-radius: var(--editor-radius-card);
  background: var(--editor-surface);
  box-shadow: 0 0 0 2px var(--editor-primary);
}
.tour-preview-card {
  display: grid;
  gap: 0.25rem;
  width: 18rem;
  padding: 1rem;
}
.tour-preview-step {
  font-size: 0.6875rem;
  color: var(--editor-text-muted);
}
.tour-preview-title {
  font-size: 0.9375rem;
  font-weight: 600;
}
.tour-preview-body {
  font-size: 0.8125rem;
  color: var(--editor-text-muted);
}
.tour-preview-foot {
  display: flex;
  justify-content: end;
  gap: 0.375rem;
  margin-top: 0.5rem;
}
</style>
