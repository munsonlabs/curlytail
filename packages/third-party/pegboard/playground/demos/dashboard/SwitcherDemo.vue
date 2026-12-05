<script setup lang="ts">
import { ref } from 'vue'
import { DashboardSwitcher, type DashboardSwitcherItem } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const WORKSPACES: DashboardSwitcherItem[] = [
  { value: 'harbour', label: 'Harbour Post', description: 'Daily news, 114k readers' },
  { value: 'weekend', label: 'Harbour Weekend', description: 'Saturday magazine, 38k readers' },
  { value: 'fieldnotes', label: 'Fieldnotes', description: 'Newsletter, 9k subscribers' },
  { value: 'archive', label: 'The Archive', description: 'Read only', disabled: true },
]
const NEW_PUBLICATION = [{ label: 'New publication', icon: 'i-lucide-plus' }]
const publication = ref('harbour')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow :label="`Where it sits (${publication})`">
      <SpecimenItem label="Its name and logo">
        <DashboardSwitcher v-model="publication" :items="WORKSPACES" :actions="NEW_PUBLICATION" class="switcher-demo-wide" />
      </SpecimenItem>
      <SpecimenItem label="Collapsed: the logo alone">
        <DashboardSwitcher v-model="publication" :items="WORKSPACES" collapsed />
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.switcher-demo-wide {
  width: 15rem;
}
</style>
