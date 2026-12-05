<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseCheckbox, BaseRadioGroup, BaseSwitch, type BaseColour, type BaseSize } from '@munsonlabs/pegboard'
import { SpecimenGrid, SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const KINDS = ['switch', 'checkbox'] as const
const ALIGNS = ['Start', 'Centre', 'End']
const COLOURS: BaseColour[] = ['neutral', 'primary', 'success', 'warning', 'error', 'info']
const SIZES: BaseSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
const KINDS_OF_PART = [
  { label: 'Widget', value: 'widget', description: 'Draws data' },
  { label: 'Component', value: 'component', description: 'Reused by widgets' },
]

const snap = ref(true)
const kind = ref('widget')
const layers = ref({ Header: true, Story: false, Footer: true })
const allLayers = computed({
  get: () => {
    const shown = Object.values(layers.value)
    return shown.every(Boolean) ? true : shown.some(Boolean) ? 'indeterminate' : false
  },
  set: (next: boolean | 'indeterminate') => {
    for (const name of Object.keys(layers.value) as (keyof typeof layers.value)[]) layers.value[name] = next === true
  },
})

const named = (value: string) => value[0].toUpperCase() + value.slice(1)
</script>

<template>
  <SpecimenSheet>
    <SpecimenGrid label="Colours, on" :rows="[...KINDS]" :columns="COLOURS" :row-name="named" :column-name="named">
      <template #default="{ row, column }">
        <BaseSwitch v-if="row === 'switch'" :color="column" :model-value="true" :aria-label="`Switch, ${column}`" />
        <BaseCheckbox v-else :color="column" :model-value="true" :aria-label="`Checkbox, ${column}`" />
      </template>
    </SpecimenGrid>

    <SpecimenGrid label="Sizes" :rows="[...KINDS]" :columns="SIZES" :row-name="named">
      <template #default="{ row, column }">
        <BaseSwitch v-if="row === 'switch'" :size="column" :model-value="true" :aria-label="`Switch, ${column}`" />
        <BaseCheckbox v-else :size="column" :model-value="true" :aria-label="`Checkbox, ${column}`" />
      </template>
    </SpecimenGrid>

    <SpecimenRow label="States">
      <SpecimenItem label="Off"><BaseSwitch aria-label="Rulers" /></SpecimenItem>
      <SpecimenItem label="On"><BaseSwitch :model-value="true" aria-label="Guides" /></SpecimenItem>
      <SpecimenItem label="Part-ticked"><BaseCheckbox model-value="indeterminate" aria-label="Some layers" /></SpecimenItem>
      <SpecimenItem label="Disabled"><BaseSwitch disabled aria-label="Sync" /></SpecimenItem>
      <SpecimenItem label="Disabled, on"><BaseCheckbox disabled :model-value="true" aria-label="Locked" /></SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="Radio groups">
      <SpecimenItem label="A list"><BaseRadioGroup :items="ALIGNS" model-value="Start" legend="Align" /></SpecimenItem>
      <SpecimenItem label="Its dot at the end">
        <BaseRadioGroup :items="ALIGNS" model-value="Centre" indicator="end" legend="Align" class="toggle-demo-radio" />
      </SpecimenItem>
      <SpecimenItem label="Turned off"><BaseRadioGroup :items="ALIGNS" model-value="End" disabled legend="Align" /></SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="With labels: a setting, a list some of which is ticked, cards to pick from">
      <div class="toggle-demo-settings">
        <BaseSwitch v-model="snap" label="Snap to the grid" description="Things dragged land on its lines." />
        <div class="toggle-demo-layers">
          <BaseCheckbox v-model="allLayers" label="Show every layer" />
          <BaseCheckbox v-for="(_shown, name) in layers" :key="name" v-model="layers[name]" :label="name" size="sm" class="toggle-demo-layer" />
        </div>
        <BaseRadioGroup v-model="kind" :items="KINDS_OF_PART" orientation="horizontal" variant="card" indicator="hidden" legend="Make a" />
        <p class="toggle-demo-status">snap: {{ snap }}, shown: {{ allLayers }}, making a {{ kind }}</p>
      </div>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.toggle-demo-radio {
  width: 8rem;
}
.toggle-demo-settings {
  display: grid;
  gap: 1.25rem;
  width: 24rem;
  max-width: 100%;
}
.toggle-demo-layers {
  display: grid;
  gap: 0.5rem;
}
.toggle-demo-layer {
  padding-inline-start: 1.5rem;
}
.toggle-demo-status {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
</style>
