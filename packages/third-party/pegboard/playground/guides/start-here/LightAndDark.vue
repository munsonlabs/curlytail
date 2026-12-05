<script setup lang="ts">
import { EditorSegmented, EditorSurface, ThemeButton, usePageScheme } from '@munsonlabs/pegboard'

const scheme = usePageScheme()
const SCHEMES = [
  { value: 'light', label: 'Light', icon: 'i-lucide-sun' },
  { value: 'dark', label: 'Dark', icon: 'i-lucide-moon' },
]
</script>

<template>
  <div class="schemes">
    <div class="schemes-row">
      <ThemeButton />
      <EditorSegmented :model-value="scheme" :items="SCHEMES" label="Theme" @update:model-value="(value) => (scheme = value as 'light' | 'dark')" />
    </div>
    <p class="schemes-text">The page is {{ scheme }}.</p>
    <EditorSurface class="schemes-card dark">
      <p>This surface is always dark: it has the <code>dark</code> class.</p>
    </EditorSurface>
  </div>
</template>

<style scoped>
.schemes {
  display: grid;
  justify-items: start;
  gap: 0.75rem;
}
.schemes-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.schemes-text {
  color: var(--editor-text-muted);
}
.schemes-card {
  padding: 0.75rem 1rem;
  color: var(--editor-text);
}
</style>
