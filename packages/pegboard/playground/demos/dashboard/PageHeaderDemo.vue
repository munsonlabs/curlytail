<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, DashboardPageHeader, EditorSegmented } from '@curlytail/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const RANGES = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
]
const range = ref('week')
</script>

<template>
  <SpecimenSheet class="page-header-demo">
    <SpecimenRow label="A title alone">
      <DashboardPageHeader as="h2" title="Overview" class="page-header-demo-item" />
    </SpecimenRow>
    <SpecimenRow label="A quieter part, a line under it, and its actions">
      <DashboardPageHeader as="h2" title="Newsroom" title-muted="this week" description="How Harbour Post is read." class="page-header-demo-item">
        <template #actions>
          <BaseButton label="Export" color="neutral" variant="outline" />
          <EditorSegmented v-model="range" :items="RANGES" label="Range" />
        </template>
      </DashboardPageHeader>
    </SpecimenRow>
    <SpecimenRow label="Centred">
      <DashboardPageHeader as="h2" title="Layouts" description="How each page of stories is laid out." centred class="page-header-demo-item">
        <template #actions><BaseButton label="New layout" icon="i-lucide-plus" color="neutral" /></template>
      </DashboardPageHeader>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.page-header-demo {
  justify-items: stretch;
  width: min(48rem, 100%);
}
.page-header-demo-item {
  width: 100%;
}
</style>
