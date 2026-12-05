<script lang="ts">
// When the last one went: one that follows it at once (an app's, then a page's) carries on without waiting again.
let goneAt = -Infinity
</script>

<script setup lang="ts">
import { onBeforeUnmount } from 'vue'
import EditorPill from '../../shell/EditorPill/EditorPill.vue'
import { useLabels } from '../../../composables/useLabels'
import type { EditorSkeletonProps } from './scripts/EditorSkeleton.types'

const props = withDefaults(defineProps<EditorSkeletonProps>(), {
  name: '',
  layout: 'card',
  tools: 12,
  actions: 5,
})
const labels = useLabels()
const following = props.following || performance.now() - goneAt < 100
onBeforeUnmount(() => (goneAt = performance.now()))
</script>

<template>
  <div class="editor-skeleton editor-stage" :data-following="following || undefined" role="status" :aria-label="label ?? labels.skeletonLabel">
    <EditorPill class="editor-skeleton-bar" data-place="start">
      <span v-if="$slots.mark" class="editor-skeleton-mark"><slot name="mark" /></span>
      <span v-if="name" class="editor-skeleton-name">{{ name }} /</span>
      <span class="editor-skeleton-bone" data-shape="title" />
    </EditorPill>
    <EditorPill class="editor-skeleton-bar" data-place="end">
      <span v-for="n in actions" :key="n" class="editor-skeleton-bone" data-shape="icon" />
      <span class="editor-skeleton-bone" data-shape="button" />
    </EditorPill>
    <div v-if="layout === 'grid'" class="editor-skeleton-frame" data-layout="grid">
      <div v-for="n in 7" :key="n" class="editor-skeleton-card">
        <span class="editor-skeleton-bone" data-shape="picture" />
        <span class="editor-skeleton-bone" data-shape="line" />
        <span class="editor-skeleton-bone" data-shape="short-line" />
      </div>
    </div>
    <div v-else class="editor-skeleton-frame">
      <span class="editor-skeleton-bone" data-shape="label" />
      <div class="editor-skeleton-card">
        <span class="editor-skeleton-bone" data-shape="picture" />
        <span class="editor-skeleton-bone" data-shape="line" />
        <span class="editor-skeleton-bone" data-shape="short-line" />
      </div>
    </div>
    <EditorPill v-if="tools" class="editor-skeleton-bar" data-place="tools">
      <span v-for="n in tools" :key="n" class="editor-skeleton-bone" data-shape="icon" />
    </EditorPill>
  </div>
</template>

<style scoped src="./styles/EditorSkeleton.css"></style>
