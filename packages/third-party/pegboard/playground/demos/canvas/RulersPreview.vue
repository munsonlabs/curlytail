<script setup lang="ts">
import { CanvasRulers } from '@munsonlabs/pegboard'

const ORIGIN = { x: 40, y: 40 }
const CARD = { x: 40, y: 30, width: 150, height: 96 }
</script>

<template>
  <div class="rulers-preview">
    <div class="rulers-preview-canvas">
      <span class="rulers-preview-box rulers-preview-card">Card</span>
      <span class="rulers-preview-box rulers-preview-photo">Photo</span>
    </div>
    <CanvasRulers :origin="ORIGIN" :highlight="CARD" :guides="[{ axis: 'x', at: 260 }]" />
  </div>
</template>

<style scoped>
.rulers-preview {
  position: relative;
  width: 30rem;
  height: 16rem;
  overflow: hidden;
  border-radius: var(--editor-radius-card);
  background: var(--editor-stage);
  box-shadow: 0 0 0 1px var(--editor-border);
}
.rulers-preview-canvas {
  position: absolute;
  inset: 2.5rem 0 0 2.5rem;
  background: var(--editor-surface);
}
.rulers-preview-box {
  position: absolute;
  display: grid;
  place-items: center;
  border-radius: 0.375rem;
  background: var(--editor-primary-soft);
  color: var(--editor-text-muted);
  font-size: 0.75rem;
}
.rulers-preview-card {
  top: 30px;
  left: 40px;
  width: 150px;
  height: 96px;
  box-shadow: 0 0 0 1px var(--editor-primary);
  color: var(--editor-text);
}
.rulers-preview-photo {
  top: 60px;
  left: 260px;
  width: 110px;
  height: 110px;
}
</style>
