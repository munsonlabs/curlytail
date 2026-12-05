<script setup lang="ts">
import { DockDropZones, DockGroup, DockSheet, DockSide, useDocks } from '@/features/docks'

/** A panel on each side of the window, with words between them: somewhere a panel can't land. */
const docks = useDocks({
  storageKey: `two-sides-${Math.random()}`,
  panels: [
    { id: 'layers', label: 'Layers', side: 'start', open: true },
    { id: 'theme', label: 'Theme', side: 'end', open: true },
  ],
})
defineExpose({ docks })
</script>

<template>
  <div class="two-sides">
    <DockSide v-for="side in ['start', 'end']" :key="side" :docks="docks" :side="side" :class="`two-sides-${side}`">
      <template #group="{ group }">
        <DockGroup :docks="docks" :group="group">
          <template #default="{ panel }">
            <p>What’s in {{ panel.label }}.</p>
          </template>
        </DockGroup>
      </template>
    </DockSide>
    <p class="two-sides-words">Words on the canvas, where a panel can’t land.</p>
    <DockDropZones :docks="docks" />
    <DockSheet :docks="docks">
      <template #default="{ panel }">
        <p>What’s in {{ panel.label }}.</p>
      </template>
    </DockSheet>
  </div>
</template>

<style scoped>
.two-sides {
  position: fixed;
  inset: 0;
}
.two-sides-start,
.two-sides-end {
  position: absolute;
  top: 1rem;
  bottom: 1rem;
}
.two-sides-start {
  left: 1rem;
}
.two-sides-end {
  right: 1rem;
}
.two-sides-words {
  position: absolute;
  top: 50%;
  left: 20rem;
  right: 20rem;
}
</style>
