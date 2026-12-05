<script setup lang="ts">
import { BaseIcon, EditorSkeleton } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="loading-preview">
    <EditorSkeleton name="Spring issue" label="Opening Spring issue…">
      <template #mark><BaseIcon name="i-lucide-layout-template" /></template>
    </EditorSkeleton>
  </div>
</template>

<style scoped>
.loading-preview {
  position: relative;
  width: 28rem;
  height: 16rem;
  overflow: hidden;
  border-radius: var(--editor-radius-card);
  background: var(--editor-surface);
  box-shadow: 0 0 0 1px var(--editor-border);
  transform: translateZ(0);
}
</style>
