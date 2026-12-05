<script setup lang="ts">
import { BaseSplitPanes } from '@munsonlabs/pegboard'

const PANES = [
  { id: 'layers', label: 'Layers', size: 25 },
  { id: 'canvas', label: 'Canvas', size: 50 },
  { id: 'inspector', label: 'Inspector', size: 25 },
]
</script>

<template>
  <div class="split-preview">
    <BaseSplitPanes :panes="PANES" :stack="false">
      <template #layers><div class="split-preview-pane">Layers</div></template>
      <template #canvas><div class="split-preview-pane">Canvas</div></template>
      <template #inspector><div class="split-preview-pane">Inspector</div></template>
    </BaseSplitPanes>
  </div>
</template>

<style scoped>
.split-preview {
  width: 26rem;
  height: 14rem;
  overflow: hidden;
  border-radius: var(--editor-radius-surface);
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow);
}
.split-preview-pane {
  display: grid;
  place-items: center;
  height: 100%;
  color: var(--editor-text-muted);
  font-size: 0.8125rem;
}
</style>
