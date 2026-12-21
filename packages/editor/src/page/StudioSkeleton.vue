<script setup lang="ts">
import type { Component } from 'vue'
import { BaseSkeleton, EditorSkeleton } from '@curlytail/pegboard'
import AppMark from './AppMark.vue'

withDefaults(defineProps<{ name?: string; kind?: 'widget' | 'layout'; mark?: Component | null; following?: boolean }>(), {
  name: '',
  kind: 'widget',
  mark: undefined,
})
</script>

<template>
  <EditorSkeleton :name="name" :tools="kind === 'layout' ? 2 : 12" :following="following" label="Opening the library…">
    <template #mark><AppMark :mark="mark" class="editor-skeleton-mark" /></template>
    <template #body>
      <div v-if="kind === 'layout'" class="editor-skeleton-slots">
        <div v-for="slot in 7" :key="slot" class="editor-skeleton-card">
          <BaseSkeleton class="editor-skeleton-picture" />
          <BaseSkeleton class="editor-skeleton-line" />
          <BaseSkeleton class="editor-skeleton-line editor-skeleton-line-short" />
        </div>
      </div>
      <div v-else class="editor-skeleton-widget">
        <BaseSkeleton class="editor-skeleton-label" />
        <div class="editor-skeleton-card">
          <BaseSkeleton class="editor-skeleton-picture" />
          <BaseSkeleton class="editor-skeleton-line" />
          <BaseSkeleton class="editor-skeleton-line editor-skeleton-line-short" />
        </div>
      </div>
    </template>
  </EditorSkeleton>
</template>

<style scoped>
.editor-skeleton-mark {
  color: var(--editor-text-muted);
}
/* A widget's editor: its name over its card, in the middle of the canvas. */
.editor-skeleton-widget {
  display: flex;
  width: min(22.5rem, 100% - 2rem);
  flex-direction: column;
  gap: 0.625rem;
}
.editor-skeleton-label {
  width: 6rem;
  height: 0.625rem;
}
.editor-skeleton-card {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding: 1rem;
  border-radius: 0.75rem;
  background: var(--editor-surface);
  box-shadow: 0 8px 24px -12px rgb(0 0 0 / 0.18);
}
.editor-skeleton-picture {
  height: 11rem;
  border-radius: 0.5rem;
}
.editor-skeleton-line {
  height: 0.75rem;
}
.editor-skeleton-line-short {
  width: 60%;
}
/* A layout's editor: its slots across the canvas under the bars, the first two wide, one column on a phone. */
.editor-skeleton-slots {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-content: start;
  align-self: stretch;
  justify-self: stretch;
  gap: 0.75rem;
  padding: 6.5rem 1.5rem 0;
}
.editor-skeleton-slots > :first-child {
  grid-column: span 2;
}
@media (max-width: 40rem) {
  .editor-skeleton-slots {
    grid-template-columns: minmax(0, 1fr);
  }
  .editor-skeleton-slots > :first-child {
    grid-column: auto;
  }
}
</style>
