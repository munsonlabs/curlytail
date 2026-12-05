<script setup lang="ts">
import { BaseCheckbox, BaseRadioGroup, BaseSwitch } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="toggle-preview">
    <BaseSwitch :model-value="true" label="Snap to the grid" description="Things dragged land on its lines." />
    <div class="toggle-preview-row">
      <BaseCheckbox model-value="indeterminate" label="Layers" />
      <BaseCheckbox :model-value="true" label="Header" />
      <BaseCheckbox label="Story" />
    </div>
    <BaseRadioGroup
      :items="[
        { label: 'Widget', value: 'widget', description: 'Draws data' },
        { label: 'Component', value: 'component', description: 'Reused' },
      ]"
      model-value="widget"
      orientation="horizontal"
      variant="card"
      indicator="hidden"
      legend="Make a"
    />
  </div>
</template>

<style scoped>
.toggle-preview {
  display: grid;
  gap: 1rem;
  width: 20rem;
}
.toggle-preview-row {
  display: flex;
  gap: 1rem;
}
</style>
