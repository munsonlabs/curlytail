<script setup lang="ts">
import { BaseCommandPalette, type BasePaletteGroup } from '@munsonlabs/pegboard'

const GROUPS: BasePaletteGroup[] = [
  {
    id: 'pages',
    label: 'Pages',
    items: [
      { label: 'Home', icon: 'i-lucide-house' },
      { label: 'Sport', icon: 'i-lucide-house' },
    ],
  },
  { id: 'commands', label: 'Commands', items: [{ label: 'Undo', icon: 'i-lucide-undo-2', kbds: ['meta', 'z'] }] },
]
</script>

<template>
  <BaseCommandPalette :groups="GROUPS" :autofocus="false" class="palette-preview" />
</template>

<style scoped>
.palette-preview {
  width: 24rem;
  height: 15rem;
  border-radius: var(--editor-radius-surface);
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow);
}
</style>
