<script setup lang="ts">
import { EditorSurface } from '@curlytail/pegboard'
import { InsertPanel, type InsertGroup } from '@curlytail/pegboard/drag'

const GROUPS: InsertGroup[] = [
  {
    label: 'Layout',
    items: [
      { label: 'Stack', icon: 'i-lucide-rows-3' },
      { label: 'Grid', icon: 'i-lucide-layout-grid' },
      { label: 'Card', icon: 'i-lucide-square' },
    ],
  },
  {
    label: 'Content',
    items: [
      { label: 'Text', icon: 'i-lucide-type' },
      { label: 'Image', icon: 'i-lucide-image' },
      { label: 'Button', icon: 'i-lucide-mouse-pointer-click' },
    ],
  },
]
</script>

<template>
  <EditorSurface float class="insert-preview">
    <InsertPanel :groups="GROUPS" />
  </EditorSurface>
</template>

<style scoped>
.insert-preview {
  display: flex;
  width: 16rem;
  height: 15rem;
  overflow: hidden;
}
</style>
