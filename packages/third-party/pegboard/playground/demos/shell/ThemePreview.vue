<script setup lang="ts">
import { EditorPill, ThemeButton } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="theme-preview">
    <span class="theme-preview-scheme light">Light</span>
    <span class="theme-preview-scheme dark">Dark</span>
  </div>
  <EditorPill><ThemeButton /></EditorPill>
</template>

<style scoped>
.theme-preview {
  display: flex;
  gap: 0.75rem;
}
.theme-preview-scheme {
  display: flex;
  align-items: end;
  width: 6rem;
  height: 4.5rem;
  padding: 0.5rem 0.625rem;
  border-radius: var(--editor-radius-base);
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow);
  color: var(--editor-text);
  font-size: 0.8125rem;
}
</style>
