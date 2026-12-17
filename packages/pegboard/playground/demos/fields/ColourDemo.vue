<script setup lang="ts">
import { ref } from 'vue'
import { ColourField, ColourSwatch, LightDarkField } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const SWATCHES = ['#2563eb', '#14b8a6', '#f59e0b', '#16a34a', '#e11d48', '#17161b']
const colour = ref('#2563eb')
const band = ref<string | undefined>('light-dark(#f4f4f5, #27272a)')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Click to pick a colour">
      <SpecimenItem label="ColourSwatch">
        <ColourSwatch v-model="colour" :swatches="SWATCHES" />
      </SpecimenItem>
      <SpecimenItem label="ColourField">
        <ColourField v-model="colour" :swatches="SWATCHES" label="Fill" class="colour-demo-field" />
      </SpecimenItem>
      <SpecimenItem label="LightDarkField">
        <LightDarkField v-model="band" :swatches="SWATCHES" label="Background" start="#ffffff" class="colour-demo-field" />
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
  <p>{{ colour }} · {{ band ?? 'none' }}</p>
</template>

<style scoped>
.colour-demo-field {
  width: 12rem;
}
</style>
