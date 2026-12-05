<script setup lang="ts">
import { ref } from 'vue'
import { BaseBreadcrumb, type BaseBreadcrumbItem } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const picked = ref('')
const pick = (label: string) => () => (picked.value = label)
const PATH: BaseBreadcrumbItem[] = [
  { label: 'Home', icon: 'i-lucide-house', onSelect: pick('Home') },
  { label: 'Customers', onSelect: pick('Customers') },
  { label: 'Ada Lovelace' },
]
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow :label="picked ? `Picked: ${picked}` : 'Each step but the last goes back to it'">
      <BaseBreadcrumb :items="PATH" />
    </SpecimenRow>
    <SpecimenRow label="With its own separator">
      <BaseBreadcrumb :items="PATH" label="Path">
        <template #separator>/</template>
      </BaseBreadcrumb>
    </SpecimenRow>
  </SpecimenSheet>
</template>
