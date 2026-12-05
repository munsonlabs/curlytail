<script setup lang="ts">
import { BaseTabs } from '@munsonlabs/pegboard'

const PANELS = [
  { value: 'layers', label: 'Layers', icon: 'i-lucide-layers' },
  { value: 'assets', label: 'Assets', icon: 'i-lucide-image' },
]
const INSPECTOR = [
  { value: 'style', label: 'Style' },
  { value: 'data', label: 'Data' },
  { value: 'motion', label: 'Motion' },
]
</script>

<template>
  <div class="tabs-preview">
    <BaseTabs :items="PANELS" model-value="layers" :content="false" size="lg" label="Panels" />
    <BaseTabs :items="INSPECTOR" model-value="style" :content="false" variant="link" label="Inspector" />
    <BaseTabs :items="INSPECTOR" model-value="data" :content="false" color="neutral" size="sm" label="Settings" />
  </div>
</template>

<style scoped>
.tabs-preview {
  display: grid;
  justify-items: center;
  gap: 1.25rem;
}
</style>
