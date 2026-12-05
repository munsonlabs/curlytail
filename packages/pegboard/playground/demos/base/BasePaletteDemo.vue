<script setup lang="ts">
import { ref } from 'vue'
import { BaseCommandPalette, type BasePaletteGroup } from '@curlytail/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const ran = ref('Nothing yet')
const GROUPS: BasePaletteGroup[] = [
  {
    id: 'pages',
    label: 'Pages',
    items: ['Home', 'News', 'Sport'].map((page) => ({
      label: page,
      icon: 'i-lucide-house',
      ...(page === 'News' && { chip: { color: 'primary' as const } }),
      onSelect: () => (ran.value = `Opened ${page}`),
    })),
  },
  {
    id: 'commands',
    label: 'Commands',
    items: [
      { label: 'Undo', icon: 'i-lucide-undo-2', kbds: ['meta', 'z'], onSelect: () => (ran.value = 'Undone') },
      { label: 'Upload an image', icon: 'i-lucide-upload', suffix: 'Images', onSelect: () => (ran.value = 'Uploading') },
      { label: 'Publish', icon: 'i-lucide-send', description: 'Readers see it at once', onSelect: () => (ran.value = 'Published') },
      { label: 'Delete the page', icon: 'i-lucide-trash-2', disabled: true },
    ],
  },
]
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Searched as it’s typed, in groups">
      <BaseCommandPalette :groups="GROUPS" :autofocus="false" class="palette-demo-palette" />
    </SpecimenRow>
    <p class="palette-demo-ran">Ran: {{ ran }}</p>
  </SpecimenSheet>
</template>

<style scoped>
.palette-demo-palette {
  width: 28rem;
  max-width: 100%;
  height: 25rem;
  border-radius: var(--editor-radius-surface);
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow);
}
.palette-demo-ran {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
</style>
