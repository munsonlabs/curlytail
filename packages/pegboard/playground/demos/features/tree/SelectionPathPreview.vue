<script setup lang="ts">
import { EditorSurface } from '@curlytail/pegboard'
import { SelectionPath, type PlainNode } from '@curlytail/pegboard/tree'

const NODES: PlainNode[] = [
  {
    id: 'page',
    label: 'Page',
    icon: 'i-lucide-frame',
    children: [
      {
        id: 'header',
        label: 'Header',
        icon: 'i-lucide-panel-top',
        children: [{ id: 'title', label: 'Title', icon: 'i-lucide-type' }],
      },
    ],
  },
]
</script>

<template>
  <EditorSurface float class="selection-path-preview">
    <SelectionPath model-value="title" :nodes="NODES" />
  </EditorSurface>
</template>

<style scoped>
.selection-path-preview {
  padding: 0.25rem;
}
</style>
