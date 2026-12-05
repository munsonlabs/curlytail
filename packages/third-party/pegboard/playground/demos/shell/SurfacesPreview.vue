<script setup lang="ts">
import { BaseButton, EditorIconButton, EditorPanelHead, EditorPill, EditorSurface } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="surfaces-preview">
    <EditorSurface class="surfaces-preview-panel">
      <EditorPanelHead icon="i-lucide-layers" label="Layers">
        <template #actions><EditorIconButton icon="i-lucide-plus" label="Add a layer" /></template>
      </EditorPanelHead>
      <p class="surfaces-preview-body">A panel’s surface.</p>
    </EditorSurface>
    <EditorSurface float class="surfaces-preview-panel">
      <EditorPanelHead icon="i-lucide-sliders-horizontal" label="Properties" />
      <p class="surfaces-preview-body">What floats over it.</p>
    </EditorSurface>
  </div>
  <EditorPill>
    <BaseButton icon="i-lucide-undo-2" color="neutral" variant="ghost" aria-label="Undo" />
    <BaseButton icon="i-lucide-redo-2" color="neutral" variant="ghost" aria-label="Redo" />
    <BaseButton color="neutral" label="Publish" />
  </EditorPill>
</template>

<style scoped>
.surfaces-preview {
  display: flex;
  gap: 1rem;
}
.surfaces-preview-panel {
  width: 13rem;
}
.surfaces-preview-body {
  padding: 0.75rem 1rem 1rem;
  font-size: 0.8125rem;
  color: var(--editor-text-muted);
}
</style>
