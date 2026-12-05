<script setup lang="ts">
import { computed, ref } from 'vue'
import { DashboardNav, type DashboardNavItem } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const current = ref('Home')
const place = (label: string, icon?: string, more: Partial<DashboardNavItem> = {}): DashboardNavItem => ({
  label,
  icon,
  active: current.value === label,
  ...more,
})

const items = computed<DashboardNavItem[]>(() => [
  place('Home', 'i-lucide-house'),
  place('Inbox', 'i-lucide-inbox', { badge: 12 }),
  { type: 'label', label: 'Workspace' },
  place('Projects', 'i-lucide-folder', { children: [place('Website'), place('Mobile app'), place('Brand')] }),
  place('Reports', 'i-lucide-chart-column'),
  place('Archive', 'i-lucide-archive', { disabled: true }),
])
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow :label="`Picked: ${current}`">
      <SpecimenItem label="Expanded">
        <DashboardNav :items="items" label="Expanded" class="nav-demo-column" @select="(item) => (current = item.label)" />
      </SpecimenItem>
      <SpecimenItem label="Collapsed: its rail">
        <DashboardNav :items="items" collapsed label="Collapsed" class="nav-demo-rail" @select="(item) => (current = item.label)" />
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.nav-demo-column,
.nav-demo-rail {
  padding: 0.5rem;
  border-radius: var(--editor-radius-surface);
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow);
}
.nav-demo-column {
  width: 15rem;
}
.nav-demo-rail {
  width: 3.5rem;
}
</style>
