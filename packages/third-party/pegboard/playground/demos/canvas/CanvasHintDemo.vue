<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, CanvasHint } from '@munsonlabs/pegboard'
import { SpecimenRow } from '../../app/specimens'

// Where edits go, as an editor with variants says it: the base, one variant picked, or following the width.
const editing = ref('auto')
</script>

<template>
  <SpecimenRow label="Quiet over the base, amber over a variant: its buttons change where edits go">
    <div class="canvas-hint-demo">
      <CanvasHint v-if="editing === 'auto'">
        <span>At 390px: <strong>Compact</strong>. Edits go to the base.</span>
        <template #actions>
          <BaseButton label="Edit Compact" size="sm" color="neutral" variant="soft" @click="editing = 'compact'" />
          <BaseButton label="Follow" icon="i-lucide-footprints" size="sm" color="neutral" variant="soft" @click="editing = 'follow'" />
        </template>
      </CanvasHint>
      <CanvasHint v-else-if="editing === 'compact'" tone="warning">
        <span>Editing <strong>Compact</strong>: changes go to its overrides.</span>
        <template #actions>
          <BaseButton label="Back to base" size="sm" color="warning" variant="soft" @click="editing = 'auto'" />
        </template>
      </CanvasHint>
      <CanvasHint v-else tone="warning" icon="i-lucide-footprints" label="Following:">
        <span>at 390px edits go to <strong>Compact</strong>.</span>
        <template #actions>
          <BaseButton label="Stop" size="sm" color="warning" variant="soft" @click="editing = 'auto'" />
        </template>
      </CanvasHint>
      <div class="canvas-hint-demo-widget">A widget on the canvas</div>
    </div>
  </SpecimenRow>
</template>

<style scoped>
.canvas-hint-demo {
  position: relative;
  display: grid;
  width: min(36rem, 100%);
  height: 18rem;
  place-items: center;
  padding-top: 3rem;
  border-radius: var(--editor-radius-card);
  background: var(--editor-stage);
  box-shadow: inset 0 0 0 1px var(--editor-border);
}
/* The canvas here is small: the hint sits nearer its top than over a whole page. */
.canvas-hint-demo :deep(.canvas-hint) {
  top: 1rem;
}
.canvas-hint-demo-widget {
  padding: 1.5rem;
  border-radius: var(--editor-radius-card);
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow);
}
</style>
