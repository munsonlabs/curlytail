<script setup lang="ts">
import { EditorPanelHead, EditorSurface } from '@munsonlabs/pegboard'
import { LayerTree, type PlainNode } from '@munsonlabs/pegboard/tree'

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
        children: [
          { id: 'logo', label: 'Logo', icon: 'i-lucide-image' },
          { id: 'title', label: 'Title', icon: 'i-lucide-type' },
        ],
      },
      { id: 'hero', label: 'Hero image', icon: 'i-lucide-image' },
      { id: 'button', label: 'Read more', icon: 'i-lucide-rectangle-horizontal' },
    ],
  },
]
</script>

<template>
  <EditorSurface float class="layer-tree-preview">
    <EditorPanelHead icon="i-lucide-layers" label="Layers" />
    <LayerTree model-value="hero" :nodes="NODES" />
  </EditorSurface>
</template>

<style scoped>
.layer-tree-preview {
  width: 18rem;
}
</style>
