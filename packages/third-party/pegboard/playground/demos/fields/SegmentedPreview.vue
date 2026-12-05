<script setup lang="ts">
import { EditorSegmented } from '@munsonlabs/pegboard'

const SIZES = [
  { value: 'sm', label: 'S' },
  { value: 'md', label: 'M' },
  { value: 'lg', label: 'L' },
]
const ALIGNS = [
  { value: 'left', label: 'Left', icon: 'i-lucide-align-left' },
  { value: 'center', label: 'Centre', icon: 'i-lucide-align-center' },
  { value: 'right', label: 'Right', icon: 'i-lucide-align-right' },
]
</script>

<template>
  <EditorSegmented model-value="md" label="Size" :items="SIZES" fill class="segmented-preview" />
  <EditorSegmented model-value="left" label="Align" :items="ALIGNS" fill class="segmented-preview" />
</template>

<style scoped>
.segmented-preview {
  width: 18rem;
}
</style>
