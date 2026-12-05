<script setup lang="ts">
import { DockGroup, DockSide, useDocks, type DockPanel } from '@/features/docks'

/** `panels` stacked down the start side of a column 40rem tall, each three lines long; remembered under `storageKey`. */
const props = defineProps<{ storageKey: string; panels: DockPanel[] }>()
const docks = useDocks({ storageKey: props.storageKey, panels: props.panels })
</script>

<template>
  <DockSide :docks="docks" side="start" class="stacked-panels">
    <template #group="{ group }">
      <DockGroup :docks="docks" :group="group">
        <template #default="{ panel }">
          <p v-for="line in 3" :key="line">{{ panel.label }}, line {{ line }}</p>
        </template>
      </DockGroup>
    </template>
  </DockSide>
</template>

<style scoped>
.stacked-panels {
  position: fixed;
  top: 0;
  inset-inline-start: 0;
  height: 40rem;
}
</style>
