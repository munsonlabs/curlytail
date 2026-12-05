<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseMenubar, type BaseMenubarMenu } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const picked = ref('Nothing yet')
const rulers = ref(true)
const grid = ref(false)
const pick = (label: string) => () => (picked.value = label)

const menus = computed<BaseMenubarMenu[]>(() => [
  {
    label: 'File',
    items: [
      [
        { label: 'New page', icon: 'i-lucide-plus', kbds: ['meta', 'n'], onSelect: pick('New page') },
        {
          label: 'Open recent',
          icon: 'i-lucide-history',
          children: [
            { label: 'Home', onSelect: pick('Home') },
            { label: 'Scores', onSelect: pick('Scores') },
          ],
        },
      ],
      [{ label: 'Publish', icon: 'i-lucide-upload', kbds: ['meta', 'shift', 'p'], onSelect: pick('Publish') }],
    ],
  },
  {
    label: 'Edit',
    items: [
      [
        { label: 'Undo', icon: 'i-lucide-undo-2', kbds: ['meta', 'z'], onSelect: pick('Undo') },
        { label: 'Redo', icon: 'i-lucide-redo-2', kbds: ['meta', 'shift', 'z'], disabled: true },
      ],
      [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', onSelect: pick('Delete') }],
    ],
  },
  {
    label: 'View',
    items: [
      { label: 'Show', type: 'label' },
      { label: 'Rulers', type: 'checkbox', checked: rulers.value, onUpdateChecked: (checked: boolean) => (rulers.value = checked) },
      { label: 'Grid', type: 'checkbox', checked: grid.value, onUpdateChecked: (checked: boolean) => (grid.value = checked) },
    ],
  },
  { label: 'Help', disabled: true, items: [] },
])
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="File, Edit and View, with Help turned off">
      <BaseMenubar :menus="menus" class="menubar-demo-bar" />
    </SpecimenRow>
    <p class="menubar-demo-picked">Picked: {{ picked }}; rulers {{ rulers ? 'on' : 'off' }}, grid {{ grid ? 'on' : 'off' }}</p>
  </SpecimenSheet>
</template>

<style scoped>
.menubar-demo-bar {
  padding: 0.25rem;
  border-radius: var(--editor-radius-surface);
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow);
}
.menubar-demo-picked {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
</style>
