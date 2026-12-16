<script setup lang="ts">
import { computed } from 'vue'
import { BarPopover, BaseButton, BaseCaption } from '@curlytail/pegboard'
import { useStudio } from '../state/createStudio'
import { usedBy } from './componentEdit'

const studio = useStudio()
const users = computed(() => (studio.selected ? usedBy(studio.widgets, studio.selected.id) : []))
</script>

<template>
  <BarPopover icon="i-lucide-network" label="Used by" :tip="`Used by ${users.length}`" width="18rem" :ui="{ button: 'used-by-button' }">
    <div class="used-by">
      <BaseCaption
        :text="users.length ? `Used by ${users.length}: changing it changes them` : 'Not used yet: add it to a widget like any block, from Insert.'"
      />
      <BaseButton
        v-for="widget in users"
        :key="widget.id"
        :label="widget.name ?? widget.id"
        icon="i-lucide-layout-template"
        size="sm"
        color="neutral"
        variant="ghost"
        @click="studio.select(widget.id)"
      />
    </div>
  </BarPopover>
</template>

<style scoped>
.used-by {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
</style>
