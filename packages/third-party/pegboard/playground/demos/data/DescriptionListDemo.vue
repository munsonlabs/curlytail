<script setup lang="ts">
import { BaseBadge, DescriptionList } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const DETAILS = [
  { label: 'Owner', value: 'Newsroom' },
  { label: 'Status', value: 'Live' },
  { label: 'Readers', value: '12,480' },
  { label: 'Updated', value: '4 Dec 2026, 09:12' },
]
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Orientations">
      <SpecimenItem label="Horizontal"><DescriptionList :items="DETAILS" class="list-demo" /></SpecimenItem>
      <SpecimenItem label="Vertical"><DescriptionList :items="DETAILS" orientation="vertical" class="list-demo-wide" /></SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="A value drawn by its slot">
      <DescriptionList :items="DETAILS" class="list-demo">
        <template #value="{ item }">
          <BaseBadge v-if="item.label === 'Status'" :label="String(item.value)" color="success" variant="soft" size="sm" />
          <template v-else>{{ item.value }}</template>
        </template>
      </DescriptionList>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.list-demo {
  width: 18rem;
}
.list-demo-wide {
  width: 28rem;
  max-width: 100%;
}
</style>
