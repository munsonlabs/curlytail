<script setup lang="ts">
import { EditorPanelHead, EditorSurface } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="docks-preview">
    <div class="docks-preview-side">
      <EditorSurface class="docks-preview-panel">
        <EditorPanelHead icon="i-lucide-layers" label="Layers" />
      </EditorSurface>
      <EditorSurface class="docks-preview-panel">
        <EditorPanelHead icon="i-lucide-box" label="Blocks" />
      </EditorSurface>
    </div>
    <div class="docks-preview-canvas">
      <span class="docks-preview-card" />
      <span class="docks-preview-card" />
    </div>
    <div class="docks-preview-side">
      <EditorSurface class="docks-preview-panel">
        <EditorPanelHead icon="i-lucide-palette" label="Theme" />
      </EditorSurface>
    </div>
  </div>
</template>

<style scoped>
.docks-preview {
  display: flex;
  gap: 0.75rem;
  width: 32rem;
  height: 16rem;
}
.docks-preview-side {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 10rem;
}
.docks-preview-panel {
  flex: 1;
}
.docks-preview-canvas {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
}
.docks-preview-card {
  width: 6rem;
  height: 4rem;
  border-radius: var(--editor-radius-card);
  background: var(--editor-surface);
  box-shadow: 0 0 0 1px var(--editor-border);
}
</style>
