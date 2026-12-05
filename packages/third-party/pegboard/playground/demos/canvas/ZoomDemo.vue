<script setup lang="ts">
import { BaseButton, BaseDropdownMenu, EditorPill, EditorSurface, useShortcuts, useZoom } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const view = useZoom()
view.fitScale.value = 0.6 // what a canvas would measure
useShortcuts(view.shortcuts)
</script>

<template>
  <SpecimenSheet class="zoom-demo">
    <SpecimenRow label="Out, a menu of steps, in; or ⌘−, ⌘0, ⌘+ and ⇧1">
      <EditorPill>
        <BaseButton icon="i-lucide-zoom-out" color="neutral" variant="ghost" aria-label="Zoom out" @click="view.zoomOut" />
        <BaseDropdownMenu :items="view.menu.value">
          <BaseButton color="neutral" variant="ghost" :label="view.zoom.value === 'fit' ? 'Fit' : `${Math.round(view.scale.value * 100)}%`" />
        </BaseDropdownMenu>
        <BaseButton icon="i-lucide-zoom-in" color="neutral" variant="ghost" aria-label="Zoom in" @click="view.zoomIn" />
      </EditorPill>
    </SpecimenRow>
    <SpecimenRow label="A canvas, drawn at that size">
      <div class="zoom-demo-canvas">
        <EditorSurface class="zoom-demo-card" :style="{ transform: `scale(${view.scale.value})` }">
          A card at {{ Math.round(view.scale.value * 100) }}%
        </EditorSurface>
      </div>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.zoom-demo {
  width: min(32rem, 100%);
  justify-items: stretch;
}
.zoom-demo-canvas {
  display: grid;
  flex: 1;
  place-items: center;
  height: 16rem;
  overflow: hidden;
  border-radius: var(--editor-radius-card);
  box-shadow: inset 0 0 0 1px var(--editor-border);
}
.zoom-demo-card {
  padding: 1.5rem;
  white-space: nowrap;
  transition: transform var(--editor-duration) var(--editor-ease);
}
</style>
