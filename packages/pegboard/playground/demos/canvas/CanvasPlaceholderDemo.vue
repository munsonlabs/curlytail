<script setup lang="ts">
import { CanvasFrame, CanvasPlaceholder } from '@curlytail/pegboard'
import { SpecimenRow } from '../../app/specimens'
</script>

<template>
  <SpecimenRow label="Where a card drew nothing: its image with no address, and a block that failed, on a light frame and a dark one">
    <div class="canvas-placeholder-demo">
      <CanvasFrame v-for="scheme in ['light', 'dark'] as const" :key="scheme" :label="`Story card, ${scheme}`" :width="260" :scheme="scheme" focused>
        <div class="canvas-placeholder-demo-card">
          <CanvasPlaceholder label="Image" icon="i-lucide-image" note="story.image is empty here" />
          <strong>Rail strike called off after late-night talks</strong>
          <CanvasPlaceholder label="Poll" tone="error" note="It couldn’t draw: votes is not iterable" />
        </div>
      </CanvasFrame>
    </div>
  </SpecimenRow>
</template>

<style scoped>
.canvas-placeholder-demo {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
}
.canvas-placeholder-demo-card {
  display: grid;
  gap: 0.75rem;
}
</style>
