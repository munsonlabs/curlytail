<script setup lang="ts">
import { ref } from 'vue'
import { EditorSurface } from '@munsonlabs/pegboard'
import { LayerTree, SelectionPath } from '@munsonlabs/pegboard/tree'
import { SpecimenRow, SpecimenSheet } from '../../../app/specimens'

const nodes = [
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
          {
            id: 'masthead',
            label: 'Masthead',
            icon: 'i-lucide-panel-top',
            children: [
              { id: 'brand', label: 'Brand', icon: 'i-lucide-panel-top', children: [{ id: 'title', label: 'Title', icon: 'i-lucide-type' }] },
            ],
          },
        ],
      },
      { id: 'hero', label: 'Hero image', icon: 'i-lucide-image' },
    ],
  },
]
const selected = ref('title')
</script>

<template>
  <SpecimenSheet class="selection-path-demo">
    <SpecimenRow label="With room for every step">
      <EditorSurface class="selection-path-demo-bar">
        <SelectionPath v-model="selected" :nodes="nodes" />
      </EditorSurface>
    </SpecimenRow>
    <SpecimenRow label="Narrow: the middle folds into a menu">
      <EditorSurface class="selection-path-demo-narrow">
        <SelectionPath v-model="selected" :nodes="nodes" label="Selection path, narrow" />
      </EditorSurface>
    </SpecimenRow>
    <SpecimenRow label="The tree it follows">
      <EditorSurface class="selection-path-demo-tree">
        <LayerTree v-model="selected" :nodes="nodes" />
      </EditorSurface>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.selection-path-demo {
  width: min(36rem, 100%);
  justify-items: stretch;
}
.selection-path-demo-bar,
.selection-path-demo-narrow {
  padding: 0.25rem;
}
.selection-path-demo-bar {
  flex: 1;
}
.selection-path-demo-narrow {
  width: 14rem;
  max-width: 100%;
}
.selection-path-demo-tree {
  width: 15rem;
  max-width: 100%;
}
</style>
