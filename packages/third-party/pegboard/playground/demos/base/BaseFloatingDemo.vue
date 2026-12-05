<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseDropdownMenu, BasePopover, BaseTooltip, type BaseMenuItems, type BaseSide } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const picked = ref('Nothing yet')
const dark = ref(false)
const items = (): BaseMenuItems => [
  [
    { label: 'Duplicate', icon: 'i-lucide-copy', kbds: ['meta', 'd'], onSelect: () => (picked.value = 'Duplicate') },
    { label: 'Dark', type: 'checkbox', checked: dark.value, onSelect: () => (dark.value = !dark.value) },
    { label: 'Theme', icon: 'i-lucide-sun', children: [{ label: 'Light' }, { label: 'Dark' }] },
  ],
  [{ label: 'Delete', icon: 'i-lucide-x', color: 'error', onSelect: () => (picked.value = 'Delete') }],
]
const SIDES: BaseSide[] = ['top', 'right', 'bottom', 'left']

const named = (value: string) => value[0].toUpperCase() + value.slice(1)
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Each opened from its button">
      <SpecimenItem label="Tooltip, with its keys">
        <BaseTooltip text="Undo" :kbds="['meta', 'z']">
          <BaseButton icon="i-lucide-undo-2" color="neutral" variant="outline" aria-label="Undo" />
        </BaseTooltip>
      </SpecimenItem>
      <SpecimenItem label="Dropdown menu">
        <BaseDropdownMenu :items="items()" :modal="false">
          <BaseButton label="Actions" color="neutral" variant="outline" trailing-icon="i-lucide-chevron-down" />
        </BaseDropdownMenu>
      </SpecimenItem>
      <SpecimenItem label="Popover">
        <BasePopover :content="{ side: 'bottom', align: 'start' }">
          <BaseButton label="Details" color="neutral" variant="outline" />
          <template #content><p class="floating-demo-popover">A surface, placed against its button.</p></template>
        </BasePopover>
      </SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="Tooltip sides">
      <SpecimenItem v-for="side in SIDES" :key="side" :label="named(side)">
        <BaseTooltip :text="`On the ${side}`" :content="{ side }">
          <BaseButton icon="i-lucide-info" color="neutral" variant="ghost" :aria-label="`A tooltip on the ${side}`" />
        </BaseTooltip>
      </SpecimenItem>
    </SpecimenRow>

    <p class="floating-demo-picked">Picked: {{ picked }}</p>
  </SpecimenSheet>
</template>

<style scoped>
.floating-demo-popover {
  max-width: 14rem;
  padding: 0.75rem;
}
.floating-demo-picked {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
</style>
