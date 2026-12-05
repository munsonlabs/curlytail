<script setup lang="ts">
import { BaseButton, BaseIcon, BaseKbd, EditorSurface } from '@munsonlabs/pegboard'

const ITEMS = [
  { label: 'Duplicate', icon: 'i-lucide-copy', kbds: ['meta', 'd'] },
  { label: 'Theme', icon: 'i-lucide-sun', kbds: [] },
  { label: 'Delete', icon: 'i-lucide-x', kbds: [] },
]
</script>

<template>
  <div class="floating-preview">
    <div class="floating-preview-column">
      <EditorSurface float class="floating-preview-tip">Undo <BaseKbd value="meta" size="sm" /><BaseKbd value="z" size="sm" /></EditorSurface>
      <BaseButton icon="i-lucide-undo-2" color="neutral" variant="outline" aria-label="Undo" />
    </div>
    <div class="floating-preview-column">
      <BaseButton label="Actions" color="neutral" variant="outline" trailing-icon="i-lucide-chevron-down" />
      <EditorSurface float class="floating-preview-menu">
        <span v-for="item in ITEMS" :key="item.label" class="floating-preview-item">
          <BaseIcon :name="item.icon" class="floating-preview-icon" />
          <span class="floating-preview-label">{{ item.label }}</span>
          <BaseKbd v-for="kbd in item.kbds" :key="kbd" :value="kbd" size="sm" />
        </span>
      </EditorSurface>
    </div>
  </div>
</template>

<style scoped>
.floating-preview {
  display: flex;
  align-items: start;
  gap: 2rem;
}
.floating-preview-column {
  display: grid;
  justify-items: start;
  gap: 0.375rem;
}
.floating-preview-tip {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
}
.floating-preview-menu {
  display: grid;
  width: 11rem;
  padding: 0.25rem;
}
.floating-preview-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.5rem;
  border-radius: var(--editor-radius-base);
  font-size: 0.8125rem;
}
.floating-preview-item:first-child {
  background: var(--editor-field-hover);
}
.floating-preview-icon {
  width: 1rem;
  height: 1rem;
  color: var(--editor-text-muted);
}
.floating-preview-label {
  flex: 1;
}
</style>
