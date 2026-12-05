<script setup lang="ts">
import { BaseCommandPalette, EditorSurface } from '@munsonlabs/pegboard'

const GROUPS = [
  { id: 'pages', label: 'Pages', items: [{ label: 'Home', icon: 'i-lucide-file' }] },
  {
    id: 'commands',
    label: 'Commands',
    items: [
      { label: 'New page…', icon: 'i-lucide-plus' },
      { label: 'Undo', icon: 'i-lucide-undo-2', kbds: ['meta', 'z'] },
    ],
  },
]
</script>

<template>
  <EditorSurface float class="palette-preview">
    <BaseCommandPalette :groups="GROUPS" :autofocus="false" label="Commands" placeholder="Search for a command…" />
  </EditorSurface>
</template>

<style scoped>
.palette-preview {
  width: 24rem;
  overflow: hidden;
}
</style>
