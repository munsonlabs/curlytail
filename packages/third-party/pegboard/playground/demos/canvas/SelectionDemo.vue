<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, EditorSurface, SelectionFrame } from '@munsonlabs/pegboard'

const NODES = [
  { id: 'headline', label: 'Text', class: 'selection-demo-text' },
  { id: 'hero', label: 'Image', class: 'selection-demo-image' },
  { id: 'read-more', label: 'Button', class: 'selection-demo-button' },
]
const selected = ref('hero')
const elements = () => [...document.querySelectorAll(`[data-node="${selected.value}"]`)]
</script>

<template>
  <div class="selection-demo">
    <p class="editor-label">Click a part of the card to select it</p>
    <EditorSurface class="selection-demo-card">
      <BaseButton
        v-for="node in NODES"
        :key="node.id"
        :data-node="node.id"
        :label="node.label"
        :class="node.class"
        color="neutral"
        variant="soft"
        @click="selected = node.id"
      />
    </EditorSurface>
    <SelectionFrame :id="selected" :elements="elements" :label="NODES.find((node) => node.id === selected)?.label" :detail="selected" />
  </div>
</template>

<style scoped>
.selection-demo {
  display: grid;
  flex: 1;
  place-content: center;
  justify-items: center;
  gap: 2.5rem;
  padding: 2rem;
}
.selection-demo-card {
  display: grid;
  justify-items: start;
  gap: 1.5rem;
  padding: 1.5rem;
}
.selection-demo-text {
  width: 16rem;
  height: 3rem;
}
.selection-demo-image {
  width: 16rem;
  height: 9rem;
}
.selection-demo-button {
  width: 8rem;
  height: 2.5rem;
}
</style>
