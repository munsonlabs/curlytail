<script setup lang="ts">
import { BaseIcon, BaseSkeleton, EditorSkeleton } from '@curlytail/pegboard'
</script>

<template>
  <div class="loading-preview">
    <EditorSkeleton name="Spring issue" label="Opening Spring issue…">
      <template #mark><BaseIcon name="i-lucide-layout-template" /></template>
      <template #body>
        <div class="loading-preview-frame">
          <BaseSkeleton class="loading-preview-label" />
          <div class="loading-preview-card">
            <BaseSkeleton class="loading-preview-picture" />
            <BaseSkeleton class="loading-preview-line" />
            <BaseSkeleton class="loading-preview-line loading-preview-line-short" />
          </div>
        </div>
      </template>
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
.loading-preview-frame {
  display: flex;
  width: min(22.5rem, 100% - 2rem);
  flex-direction: column;
  gap: 0.625rem;
}
.loading-preview-label {
  width: 6rem;
  height: 0.625rem;
}
.loading-preview-card {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding: 1rem;
  border-radius: 0.75rem;
  background: var(--editor-surface);
  box-shadow: 0 8px 24px -12px rgb(0 0 0 / 0.18);
}
.loading-preview-picture {
  height: 11rem;
  border-radius: 0.5rem;
}
.loading-preview-line {
  height: 0.75rem;
}
.loading-preview-line-short {
  width: 60%;
}
</style>
