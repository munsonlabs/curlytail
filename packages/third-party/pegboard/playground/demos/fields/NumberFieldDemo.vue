<script setup lang="ts">
import { ref } from 'vue'
import { NumberField } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const width = ref('240px')
const height = ref('50%')
const rotation = ref('0deg')
const opacity = ref(1)
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Drag a label, or type a sum (10 + 4)">
      <SpecimenItem label="Units: px, rem or %">
        <div class="number-field-demo-pair">
          <NumberField v-model="width" label="W" name="Width" :units="['px', 'rem', '%']" :min="0" />
          <NumberField v-model="height" label="H" name="Height" :units="['px', 'rem', '%']" :min="0" />
        </div>
      </SpecimenItem>
      <SpecimenItem label="One unit: deg">
        <NumberField v-model="rotation" label="↻" name="Rotation" :units="['deg']" class="number-field-demo-field" />
      </SpecimenItem>
      <SpecimenItem label="No unit, 0 to 1">
        <NumberField v-model="opacity" label="Opacity" :min="0" :max="1" :step="0.01" class="number-field-demo-field" />
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="States">
      <SpecimenItem label="Disabled">
        <NumberField model-value="12px" label="X" name="Left" :units="['px']" disabled class="number-field-demo-field" />
      </SpecimenItem>
      <SpecimenItem label="Empty">
        <NumberField label="Y" name="Top" :units="['px']" placeholder="Auto" class="number-field-demo-field" />
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
  <p>width: {{ width }}, height: {{ height }}, rotate: {{ rotation }}, opacity: {{ opacity }}</p>
</template>

<style scoped>
.number-field-demo-field {
  width: 8.5rem;
}
.number-field-demo-pair {
  display: grid;
  grid-template-columns: repeat(2, 8.5rem);
  gap: 0.375rem;
}
</style>
