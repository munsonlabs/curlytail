<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseButton, EditorPill } from '@munsonlabs/pegboard'
import { DockDropZones, DockFloating, DockGroup, DockPlaceButton, DockSide, useDocks } from '@munsonlabs/pegboard/docks'

const docks = useDocks({
  storageKey: 'pegboard-playground',
  widths: { start: 14, end: 14 },
  panels: [
    { id: 'layers', label: 'Layers', icon: 'i-lucide-layers', side: 'start', fit: true, open: true },
    { id: 'blocks', label: 'Blocks', icon: 'i-lucide-box', side: 'start', fit: true, open: true },
    { id: 'theme', label: 'Theme', icon: 'i-lucide-palette', side: 'end', group: 'design', fit: true, open: true },
    { id: 'json', label: 'JSON', icon: 'i-lucide-braces', side: 'end', group: 'design', fit: true },
    { id: 'inspector', label: 'Inspector', icon: 'i-lucide-sliders-horizontal', float: true, width: '16rem', open: true },
  ],
})

// The floating panel follows whichever card was clicked last.
const selected = ref<Element | null>()
const anchor = () => selected.value

// What's between the sides keeps clear of them, as wide as they're open. The start side is on the left, and right to
// left on the right.
const canvasInset = computed(() => ({
  insetInlineStart: `calc(${docks.inset.value.start} + 1.5rem)`,
  insetInlineEnd: `calc(${docks.inset.value.end} + 1.5rem)`,
}))
</script>

<template>
  <div class="docks-page">
    <DockSide v-for="side in ['start', 'end']" :key="side" :docks="docks" :side="side" class="docks-side" :class="`docks-side-${side}`">
      <template #group="{ group }">
        <DockGroup :docks="docks" :group="group">
          <template #default="{ panel }">
            <p class="docks-panel">
              {{ panel.label }}: drag its head onto another group to add it as a tab, just above or below one to split the side, or to the other side.
            </p>
          </template>
        </DockGroup>
      </template>
    </DockSide>

    <div class="docks-canvas" :style="canvasInset">
      <div class="docks-toggles">
        <EditorPill>
          <BaseButton
            v-for="panel in docks.panelList.value"
            :key="panel.id"
            :icon="panel.icon"
            :color="docks.panels[panel.id] ? 'primary' : 'neutral'"
            variant="ghost"
            :aria-label="panel.label"
            @click="docks.togglePanel(panel.id)"
          />
        </EditorPill>
      </div>
      <div class="docks-cards">
        <button v-for="card in 3" :key="card" class="docks-card" @click="selected = $event.currentTarget as Element">Card {{ card }}</button>
      </div>
      <BaseButton color="neutral" variant="outline" icon="i-lucide-rotate-ccw" label="Reset the docks" @click="docks.resetDocks" />
    </div>

    <DockFloating v-for="panel in docks.floatingOpen.value" :key="panel.id" :docks="docks" :panel="panel" :anchor="anchor">
      <DockGroup :docks="docks" :group="{ active: panel, panels: [panel] }">
        <template #actions><DockPlaceButton :docks="docks" :id="panel.id" /></template>
        <template #default>
          <p class="docks-panel">{{ panel.label }}, floating beside the card you clicked.</p>
        </template>
      </DockGroup>
    </DockFloating>
    <DockDropZones :docks="docks" />
  </div>
</template>

<style scoped>
.docks-page {
  position: absolute;
  inset: 0;
}
.docks-side {
  position: absolute;
  top: 0.75rem;
  bottom: 0.75rem;
}
.docks-side-start {
  inset-inline-start: 0.75rem;
}
.docks-side-end {
  inset-inline-end: 0.75rem;
}
.docks-panel {
  margin: 0;
  padding: 0.75rem;
  font-size: 0.8125rem;
  color: var(--editor-text-muted);
}
.docks-canvas {
  position: absolute;
  top: 0.75rem;
  bottom: 0.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  transition:
    left var(--editor-duration) var(--editor-ease),
    right var(--editor-duration) var(--editor-ease);
}
.docks-toggles {
  display: flex;
  justify-content: center;
}
.docks-cards {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
}
.docks-card {
  width: 7rem;
  height: 5rem;
  border-radius: 0.75rem;
  border: 1px solid var(--editor-border);
  background: var(--editor-surface);
  cursor: pointer;
}
</style>
