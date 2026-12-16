<script setup lang="ts">
import type { Component } from 'vue'
import { EditorSkeleton } from '@curlytail/pegboard'
import AppMark from './AppMark.vue'

withDefaults(defineProps<{ name?: string; kind?: 'widget' | 'layout'; mark?: Component | null; following?: boolean }>(), {
  name: '',
  kind: 'widget',
  mark: undefined,
})
</script>

<template>
  <EditorSkeleton
    :name="name"
    :layout="kind === 'layout' ? 'grid' : 'card'"
    :tools="kind === 'layout' ? 2 : 12"
    :following="following"
    label="Opening the library…"
  >
    <template #mark><AppMark :mark="mark" class="editor-skeleton-mark" /></template>
  </EditorSkeleton>
</template>

<style scoped>
.editor-skeleton-mark {
  color: var(--editor-text-muted);
}
</style>
