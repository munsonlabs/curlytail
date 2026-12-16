<script setup lang="ts">
import { ref } from 'vue'
import { BaseIcon, CanvasFrame } from '@curlytail/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const FRAMES = [
  { id: 'page', label: 'A sample', icon: 'i-lucide-database', scheme: undefined },
  { id: 'light', label: 'Light', icon: 'i-lucide-sun', scheme: 'light' },
  { id: 'dark', label: 'Dark', icon: 'i-lucide-moon', scheme: 'dark' },
] as const
const focused = ref<string>('page')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="The one being edited drawn out, the others quieter: click a label to edit that one">
      <div class="canvas-frame-demo">
        <CanvasFrame
          v-for="frame in FRAMES"
          :key="frame.id"
          :label="frame.label"
          :icon="frame.icon"
          :scheme="frame.scheme"
          :width="220"
          :focused="focused === frame.id"
          @focus="focused = frame.id"
        >
          <p class="canvas-frame-demo-title">Rail strike called off</p>
          <p>Unions accepted a revised offer.</p>
          <template #meta>
            220
            <BaseIcon :name="frame.scheme === 'dark' ? 'i-lucide-moon' : 'i-lucide-sun'" />
          </template>
        </CanvasFrame>
      </div>
    </SpecimenRow>
    <SpecimenRow label="On a canvas zoomed to 50%, its tag the same size on screen (--canvas-scale)">
      <div class="canvas-frame-demo">
        <div class="canvas-frame-demo-zoomed">
          <CanvasFrame label="A sample" icon="i-lucide-database" :width="220">
            <p class="canvas-frame-demo-title">Rail strike called off</p>
            <template #meta>220</template>
          </CanvasFrame>
        </div>
      </div>
    </SpecimenRow>
    <SpecimenRow label="No tag, as wide as what's in it">
      <div class="canvas-frame-demo">
        <CanvasFrame>A frame with nothing over it</CanvasFrame>
      </div>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.canvas-frame-demo {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  padding: 2rem;
  border-radius: var(--editor-radius-card);
  background: var(--editor-stage);
}
.canvas-frame-demo-zoomed {
  --canvas-scale: 0.5;
  zoom: 0.5;
}
.canvas-frame-demo-title {
  font-weight: 600;
}
</style>
