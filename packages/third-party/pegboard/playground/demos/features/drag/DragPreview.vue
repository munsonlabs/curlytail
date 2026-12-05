<script setup lang="ts">
import { BaseIcon, EditorPanelHead, EditorSurface } from '@munsonlabs/pegboard'

const ROWS = ['Headline', 'Image', 'Summary', 'Byline']
</script>

<template>
  <EditorSurface float class="drag-preview">
    <EditorPanelHead icon="i-lucide-list" label="Drag to reorder" />
    <ul class="drag-preview-list">
      <li
        v-for="(row, index) in ROWS"
        :key="row"
        class="drag-preview-row"
        :data-lifted="index === 1 || undefined"
        :data-drop="index === 3 || undefined"
      >
        <BaseIcon name="i-lucide-grip-vertical" class="drag-preview-grip" />{{ row }}
      </li>
    </ul>
  </EditorSurface>
</template>

<style scoped>
.drag-preview {
  width: 18rem;
}
.drag-preview-list {
  display: grid;
  gap: 0.25rem;
  padding: 0.5rem;
  list-style: none;
}
.drag-preview-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.625rem;
  border-radius: var(--editor-radius-control);
  background: var(--editor-field);
  font-size: 0.875rem;
}
.drag-preview-row[data-lifted] {
  background: transparent;
  box-shadow: inset 0 0 0 1px var(--editor-border-strong);
}
.drag-preview-row[data-drop] {
  box-shadow: 0 -3px 0 -1px var(--editor-primary);
}
.drag-preview-grip {
  color: var(--editor-text-dimmed);
}
</style>
