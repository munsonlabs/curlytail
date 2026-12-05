<script setup lang="ts">
import { BarPopover, EditorPill, EditorSurface } from '@munsonlabs/pegboard'
</script>

<template>
  <EditorSurface float class="bar-popover-preview-content">
    <p class="bar-popover-preview-title">Props</p>
    <p class="bar-popover-preview-text">What the selected element is given: its title, its image.</p>
  </EditorSurface>
  <EditorPill>
    <BarPopover icon="i-lucide-sliders-horizontal" label="Props">Its props.</BarPopover>
    <BarPopover icon="i-lucide-git-branch" label="Variant" active>Its variant.</BarPopover>
    <BarPopover icon="i-lucide-palette" label="Style" dot>Its style.</BarPopover>
  </EditorPill>
</template>

<style scoped>
.bar-popover-preview-content {
  display: grid;
  gap: 0.25rem;
  width: 16rem;
  padding: 0.75rem 1rem;
}
.bar-popover-preview-title {
  font-size: 0.8125rem;
  font-weight: 600;
}
.bar-popover-preview-text {
  font-size: 0.8125rem;
  color: var(--editor-text-muted);
}
</style>
