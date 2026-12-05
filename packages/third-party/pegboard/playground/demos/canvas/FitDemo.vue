<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from 'vue'
import { BaseButton, BaseDropdownMenu, EditorChoice, EditorPill, undoControls, useFitLevel } from '@munsonlabs/pegboard'
import { WidthHandle } from '@munsonlabs/pegboard/devices'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const SCHEMES = [
  { value: 'light', label: 'Light', icon: 'i-lucide-sun' },
  { value: 'dark', label: 'Dark', icon: 'i-lucide-moon' },
]
const WIDTHS = [
  { value: 'phone', label: 'Phone', icon: 'i-lucide-smartphone' },
  { value: 'tablet', label: 'Tablet', icon: 'i-lucide-tablet' },
  { value: 'desktop', label: 'Desktop', icon: 'i-lucide-monitor' },
]
const scheme = ref('light')
const screen = ref('phone')
// As wide as it can start, up to 560px, the screen's own width less a margin on a phone.
const room = ref(560)
onMounted(() => (room.value = Math.min(560, window.innerWidth - 96)))
const history = undoControls({ undo: () => {}, redo: () => {}, canUndo: true, canRedo: false })

// What gives way first, as the room gets smaller: light or dark becomes one button, then the width a menu, then
// Publish its icon, then undo and redo go into ⋯.
const toolbar = useTemplateRef('toolbar')
const { level } = useFitLevel({ levels: 4, root: () => toolbar.value })
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Drag the room’s right edge: the bars fold as it narrows">
      <div class="fit-room" :style="{ width: `${room}px` }">
        <div ref="toolbar" class="fit-toolbar">
          <EditorPill data-fit-bar class="fit-bar">
            <template v-if="level < 4">
              <BaseButton
                v-for="button in history.buttons.value"
                :key="button.label"
                :icon="button.icon"
                :aria-label="button.label"
                :disabled="button.disabled"
                color="neutral"
                variant="ghost"
              />
            </template>
            <BaseDropdownMenu v-else :items="[history.menu.value]">
              <BaseButton icon="i-lucide-ellipsis" color="neutral" variant="ghost" aria-label="More" />
            </BaseDropdownMenu>
            <BaseButton icon="i-lucide-send" :label="level >= 3 ? undefined : 'Publish'" aria-label="Publish" color="primary" />
          </EditorPill>
          <EditorPill data-fit-bar class="fit-bar">
            <EditorChoice v-model="scheme" :items="SCHEMES" label="Scheme" :as="level >= 1 ? 'cycle' : 'buttons'" />
            <EditorChoice v-model="screen" :items="WIDTHS" label="Width" :as="level >= 2 ? 'menu' : 'buttons'" />
          </EditorPill>
        </div>
        <WidthHandle
          :width="room"
          side="right"
          label="Room"
          class="fit-handle"
          @update:width="(width) => (room = Math.min(Math.max(width, 160), 640))"
        />
      </div>
    </SpecimenRow>
    <SpecimenRow label="Folded">
      <SpecimenItem label="Level">
        <span class="fit-readout">{{ level }} of 4</span>
      </SpecimenItem>
      <SpecimenItem label="Room">
        <span class="fit-readout">{{ room }}px</span>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.fit-room {
  position: relative;
  padding: 0.75rem;
  border: 1px dashed var(--editor-border-strong);
  border-radius: var(--editor-radius-card);
}
.fit-toolbar {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
}
.fit-handle {
  position: absolute;
  top: 50%;
  right: -0.1875rem;
  translate: 0 -50%;
}
.fit-readout {
  padding: 0.375rem 0.625rem;
  border-radius: var(--editor-radius-base);
  background: var(--editor-field);
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
}
/* A bar shrinks with its room rather than spill out of it, and what's in it doesn't, so the fitting sees it squeezed. */
.fit-bar {
  min-width: 0;
  overflow: hidden;
}
.fit-bar > :deep(*) {
  flex-shrink: 0;
}
</style>
