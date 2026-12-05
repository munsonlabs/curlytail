<script setup lang="ts">
import { BaseButton, EditorPill, EditorSurface } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="zoom-preview">
    <EditorSurface class="zoom-preview-card">A card at 150%</EditorSurface>
    <EditorPill>
      <BaseButton icon="i-lucide-zoom-out" color="neutral" variant="ghost" aria-label="Zoom out" />
      <BaseButton color="neutral" variant="ghost" label="150%" />
      <BaseButton icon="i-lucide-zoom-in" color="neutral" variant="ghost" aria-label="Zoom in" />
    </EditorPill>
  </div>
</template>

<style scoped>
.zoom-preview {
  display: grid;
  justify-items: center;
  gap: 1.5rem;
}
.zoom-preview-card {
  padding: 1.75rem 2.25rem;
  font-size: 1.25rem;
}
</style>
