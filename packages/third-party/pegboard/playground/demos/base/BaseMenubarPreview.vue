<script setup lang="ts">
import { BaseIcon, BaseKbd, EditorSurface } from '@munsonlabs/pegboard'

const MENUS = ['File', 'Edit', 'View', 'Help']
const ITEMS = [
  { label: 'Undo', icon: 'i-lucide-undo-2', kbds: ['meta', 'z'] },
  { label: 'Redo', icon: 'i-lucide-redo-2', kbds: ['meta', 'shift', 'z'] },
  { label: 'Delete', icon: 'i-lucide-trash-2', kbds: [] },
]
</script>

<template>
  <div class="menubar-preview">
    <EditorSurface float class="menubar-preview-bar">
      <span v-for="menu in MENUS" :key="menu" class="menubar-preview-menu" :data-open="menu === 'Edit' || undefined">{{ menu }}</span>
    </EditorSurface>
    <EditorSurface float class="menubar-preview-list">
      <span v-for="item in ITEMS" :key="item.label" class="menubar-preview-item">
        <BaseIcon :name="item.icon" class="menubar-preview-icon" />
        <span class="menubar-preview-label">{{ item.label }}</span>
        <BaseKbd v-for="kbd in item.kbds" :key="kbd" :value="kbd" size="sm" />
      </span>
    </EditorSurface>
  </div>
</template>

<style scoped>
.menubar-preview {
  display: grid;
  justify-items: start;
  gap: 0.375rem;
}
.menubar-preview-bar {
  display: flex;
  gap: 0.125rem;
  padding: 0.25rem;
}
.menubar-preview-menu {
  padding: 0.25rem 0.625rem;
  border-radius: var(--editor-radius-base);
  font-size: 0.8125rem;
}
.menubar-preview-menu[data-open] {
  background: var(--editor-field-hover);
}
.menubar-preview-list {
  display: grid;
  width: 13rem;
  margin-inline-start: 2.75rem;
  padding: 0.25rem;
}
.menubar-preview-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.5rem;
  font-size: 0.8125rem;
}
.menubar-preview-icon {
  width: 1rem;
  height: 1rem;
  color: var(--editor-text-muted);
}
.menubar-preview-label {
  flex: 1;
}
</style>
