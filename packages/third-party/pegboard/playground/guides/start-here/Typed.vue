<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseButton, BaseDropdownMenu, type BaseMenuItem } from '@munsonlabs/pegboard'

type SortBy = 'name' | 'date'
const sortBy = ref<SortBy>('name')

const sortItem = (value: SortBy, label: string): BaseMenuItem => ({
  label,
  type: 'checkbox',
  checked: sortBy.value === value,
  onSelect: () => (sortBy.value = value),
})
const items = computed<BaseMenuItem[]>(() => [sortItem('name', 'By name'), sortItem('date', 'By date')])
</script>

<template>
  <BaseDropdownMenu :items="items">
    <BaseButton :label="`Sorted by ${sortBy}`" icon="i-lucide-arrow-down" color="neutral" variant="outline" />
  </BaseDropdownMenu>
</template>
