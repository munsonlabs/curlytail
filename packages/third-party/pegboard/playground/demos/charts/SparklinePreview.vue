<script setup lang="ts">
import { EditorSurface, Sparkline } from '@munsonlabs/pegboard'

const ROWS = [
  { name: 'Visits', total: '12.4K', values: [42, 48, 45, 51, 58, 54, 61, 66, 63, 71, 76, 82], color: 1 as const },
  { name: 'Sign-ups', total: '318', values: [12, 9, 14, 11, 16, 15, 13, 18, 21, 19, 24, 23], color: 3 as const },
  { name: 'Refunds', total: '24', values: [6, 7, 5, 8, 6, 4, 5, 3, 4, 2, 3, 2], color: 2 as const },
]
</script>

<template>
  <EditorSurface float class="sparkline-preview">
    <div v-for="row in ROWS" :key="row.name" class="sparkline-preview-row">
      <span class="sparkline-preview-name">{{ row.name }}</span>
      <Sparkline :values="row.values" :color="row.color" variant="area" dot class="sparkline-preview-line" />
      <strong class="sparkline-preview-total">{{ row.total }}</strong>
    </div>
  </EditorSurface>
</template>

<style scoped>
.sparkline-preview {
  display: grid;
  gap: 0.75rem;
  width: 24rem;
  padding: 1rem;
}
.sparkline-preview-row {
  display: grid;
  grid-template-columns: 5rem 1fr 3.5rem;
  align-items: center;
  gap: 1rem;
  font-size: 0.875rem;
}
.sparkline-preview-name {
  color: var(--editor-text-muted);
}
.sparkline-preview-line {
  --sparkline-height: 2.25rem;
}
.sparkline-preview-total {
  text-align: end;
  font-variant-numeric: tabular-nums;
}
</style>
