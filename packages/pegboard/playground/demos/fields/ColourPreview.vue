<script setup lang="ts">
const SWATCHES = ['#2563eb', '#14b8a6', '#f59e0b', '#16a34a', '#e11d48', '#17161b']
</script>

<template>
  <div class="colour-preview">
    <span v-for="swatch in SWATCHES" :key="swatch" class="colour-preview-swatch" :style="{ background: swatch }" />
  </div>
  <code class="colour-preview-value">#2563eb</code>
</template>

<style scoped>
.colour-preview {
  display: flex;
  gap: 0.5rem;
}
.colour-preview-swatch {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: var(--editor-radius-base);
  box-shadow: inset 0 0 0 1px var(--editor-border);
}
.colour-preview-swatch:first-child {
  outline: 2px solid var(--editor-primary);
  outline-offset: 2px;
}
.colour-preview-value {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
</style>
