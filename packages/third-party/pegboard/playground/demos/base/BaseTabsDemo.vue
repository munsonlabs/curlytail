<script setup lang="ts">
import { ref } from 'vue'
import { BaseTabs, type BaseColour, type BaseSize } from '@munsonlabs/pegboard'
import { SpecimenGrid, SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const VARIANTS = ['pill', 'link'] as const
const COLOURS: BaseColour[] = ['primary', 'neutral']
const SIZES: BaseSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
const VIEWS = [
  { value: 'page', label: 'Page' },
  { value: 'code', label: 'Code' },
]
const PANELS = [
  { value: 'layers', label: 'Layers', icon: 'i-lucide-layers' },
  { value: 'assets', label: 'Assets', icon: 'i-lucide-image' },
  { value: 'history', label: 'History', icon: 'i-lucide-history', disabled: true },
]
const INSPECTOR = [
  { value: 'style', label: 'Style' },
  { value: 'data', label: 'Data' },
  { value: 'motion', label: 'Motion' },
]

const panel = ref('layers')
const side = ref('style')

const named = (value: string) => value[0].toUpperCase() + value.slice(1)
</script>

<template>
  <SpecimenSheet>
    <SpecimenGrid label="Variants and colours" :rows="[...VARIANTS]" :columns="COLOURS" :row-name="named" :column-name="named">
      <template #default="{ row, column }">
        <BaseTabs :items="VIEWS" model-value="page" :variant="row" :color="column" :content="false" :label="`View, ${row} ${column}`" />
      </template>
    </SpecimenGrid>

    <SpecimenGrid label="Sizes" :rows="SIZES" :columns="[...VARIANTS]" :column-name="named">
      <template #default="{ row, column }">
        <BaseTabs :items="VIEWS" model-value="page" :size="row" :variant="column" :content="false" :label="`View, ${column} ${row}`" />
      </template>
    </SpecimenGrid>

    <SpecimenRow label="With their panels">
      <SpecimenItem label="Icons, one turned off">
        <BaseTabs v-model="panel" :items="PANELS" label="Panels" class="tabs-demo-tabs">
          <template #layers><p class="tabs-demo-panel">The page’s layers.</p></template>
          <template #assets><p class="tabs-demo-panel">Pictures and fonts.</p></template>
        </BaseTabs>
      </SpecimenItem>
      <SpecimenItem label="Down a side">
        <BaseTabs v-model="side" :items="INSPECTOR" orientation="vertical" variant="link" label="Inspector" class="tabs-demo-side">
          <template #content="{ item }">
            <p class="tabs-demo-panel">{{ item.label }} of what’s selected.</p>
          </template>
        </BaseTabs>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.tabs-demo-tabs {
  width: 20rem;
}
.tabs-demo-side {
  width: 15rem;
}
.tabs-demo-panel {
  padding: 0.5rem 0.25rem;
  color: var(--editor-text-muted);
  font-size: 0.8125rem;
}
</style>
