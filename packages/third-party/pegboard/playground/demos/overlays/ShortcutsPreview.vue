<script setup lang="ts">
import { BaseKbd, EditorPanelHead, EditorSurface } from '@munsonlabs/pegboard'

const KEYS = [
  { label: 'Undo', keys: ['meta', 'z'] },
  { label: 'Redo', keys: ['shift', 'meta', 'z'] },
  { label: 'These shortcuts', keys: ['?'] },
  { label: 'Hold and drag to pan', keys: ['space'] },
]
</script>

<template>
  <EditorSurface float class="shortcuts-preview">
    <EditorPanelHead icon="i-lucide-keyboard" label="Shortcuts" />
    <ul class="shortcuts-preview-list">
      <li v-for="shortcut in KEYS" :key="shortcut.label" class="shortcuts-preview-row">
        {{ shortcut.label }}
        <span class="shortcuts-preview-keys"><BaseKbd v-for="key in shortcut.keys" :key="key" :value="key" /></span>
      </li>
    </ul>
  </EditorSurface>
</template>

<style scoped>
.shortcuts-preview {
  width: 20rem;
}
.shortcuts-preview-list {
  display: grid;
  gap: 0.25rem;
  padding: 0.5rem 0.75rem 0.75rem;
  list-style: none;
}
.shortcuts-preview-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 1.75rem;
  font-size: 0.8125rem;
}
.shortcuts-preview-keys {
  display: flex;
  gap: 0.25rem;
}
</style>
