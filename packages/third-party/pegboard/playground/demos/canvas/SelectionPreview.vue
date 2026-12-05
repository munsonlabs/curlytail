<script setup lang="ts">
import { EditorSurface } from '@munsonlabs/pegboard'

const CORNERS = ['top-left', 'top-right', 'bottom-left', 'bottom-right']
</script>

<template>
  <EditorSurface class="selection-preview">
    <span class="selection-preview-block selection-preview-text" />
    <span class="selection-preview-picked">
      <span class="selection-preview-block selection-preview-image" />
      <span class="selection-preview-tag">Image</span>
      <span v-for="corner in CORNERS" :key="corner" class="selection-preview-corner" :data-corner="corner" />
      <span class="selection-preview-size">256 × 144</span>
    </span>
    <span class="selection-preview-block selection-preview-button" />
  </EditorSurface>
</template>

<style scoped>
.selection-preview {
  display: grid;
  justify-items: start;
  gap: 1.25rem;
  padding: 1.5rem;
}
.selection-preview-block {
  display: block;
  border-radius: var(--editor-radius-base);
  background: var(--editor-field);
}
.selection-preview-text {
  width: 16rem;
  height: 2rem;
}
.selection-preview-image {
  width: 16rem;
  height: 7rem;
}
.selection-preview-button {
  width: 7rem;
  height: 2rem;
}
.selection-preview-picked {
  position: relative;
  outline: 1.5px solid var(--editor-primary);
}
.selection-preview-tag,
.selection-preview-size {
  position: absolute;
  padding: 0.0625rem 0.375rem;
  border-radius: var(--editor-radius-control);
  background: var(--editor-primary);
  color: var(--editor-text-inverted);
  font-size: 0.6875rem;
  white-space: nowrap;
}
.selection-preview-tag {
  bottom: calc(100% + 0.375rem);
  left: -1px;
}
.selection-preview-size {
  top: calc(100% + 0.375rem);
  left: 50%;
  translate: -50% 0;
}
.selection-preview-corner {
  position: absolute;
  width: 0.5rem;
  height: 0.5rem;
  border: 1.5px solid var(--editor-primary);
  background: var(--editor-surface);
  translate: -50% -50%;
}
.selection-preview-corner[data-corner$='left'] {
  left: 0;
}
.selection-preview-corner[data-corner$='right'] {
  left: 100%;
}
.selection-preview-corner[data-corner^='top'] {
  top: 0;
}
.selection-preview-corner[data-corner^='bottom'] {
  top: 100%;
}
</style>
