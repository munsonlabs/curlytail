<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseKbd, CommandPalette, useNotify, useShortcuts } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const open = ref(false)
const notify = useNotify()
useShortcuts([{ keys: ['meta', 'k'], run: () => (open.value = !open.value), whileTyping: true }])

const GROUPS = [
  {
    id: 'pages',
    label: 'Pages',
    items: ['Home', 'News', 'Sport'].map((page) => ({ label: page, icon: 'i-lucide-file', onSelect: () => notify(`Opened ${page}`) })),
  },
  {
    id: 'commands',
    label: 'Commands',
    items: [
      { label: 'New page…', icon: 'i-lucide-plus', onSelect: () => notify('New page') },
      { label: 'Undo', icon: 'i-lucide-undo-2', kbds: ['meta', 'z'], shortcut: 'undo', onSelect: () => notify('Undone') },
      { label: 'Export…', icon: 'i-lucide-download', onSelect: () => notify('Exported') },
    ],
  },
]
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Opened">
      <SpecimenItem label="By its button">
        <BaseButton color="neutral" variant="outline" icon="i-lucide-search" label="Open the palette" @click="open = true" />
      </SpecimenItem>
      <SpecimenItem label="Or its keys, anywhere">
        <span class="palette-demo-keys"><BaseKbd value="meta" /><BaseKbd value="k" /></span>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
  <CommandPalette v-model:open="open" :groups="GROUPS" />
</template>

<style scoped>
.palette-demo-keys {
  display: flex;
  gap: 0.25rem;
}
</style>
