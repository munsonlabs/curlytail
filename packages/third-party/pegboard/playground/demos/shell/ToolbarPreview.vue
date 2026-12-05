<script setup lang="ts">
import { EditorToolbar, EditorToolbarButton, EditorToolbarSeparator, EditorToolbarToggles } from '@munsonlabs/pegboard'

const TOOLS = [
  { value: 'select', label: 'Select', icon: 'i-lucide-mouse-pointer-2' },
  { value: 'hand', label: 'Pan', icon: 'i-lucide-hand' },
  { value: 'text', label: 'Text', icon: 'i-lucide-type' },
]
const MARKS = [
  { value: 'bold', label: 'Bold', icon: 'i-lucide-bold' },
  { value: 'italic', label: 'Italic', icon: 'i-lucide-italic' },
]
</script>

<template>
  <EditorToolbar label="Editing" float>
    <EditorToolbarToggles model-value="select" :items="TOOLS" label="Tools" />
    <EditorToolbarSeparator />
    <EditorToolbarToggles :model-value="['bold']" :items="MARKS" type="multiple" label="Text marks" />
    <EditorToolbarSeparator />
    <EditorToolbarButton label="Undo" icon="i-lucide-undo-2" />
    <EditorToolbarButton label="Share" icon="i-lucide-share" show-label />
  </EditorToolbar>
</template>
