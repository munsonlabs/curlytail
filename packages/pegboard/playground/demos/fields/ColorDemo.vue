<script setup lang="ts">
import { ref } from 'vue'
import { ColorField, ColorSwatch, LightDarkField } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const SWATCHES = ['#2563eb', '#14b8a6', '#f59e0b', '#16a34a', '#e11d48', '#17161b']
const color = ref('#2563eb')
const band = ref<string | undefined>('light-dark(#f4f4f5, #27272a)')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Click to pick a color">
      <SpecimenItem label="ColorSwatch">
        <ColorSwatch v-model="color" :swatches="SWATCHES" />
      </SpecimenItem>
      <SpecimenItem label="ColorField">
        <ColorField v-model="color" :swatches="SWATCHES" label="Fill" class="color-demo-field" />
      </SpecimenItem>
      <SpecimenItem label="LightDarkField">
        <LightDarkField v-model="band" :swatches="SWATCHES" label="Background" start="#ffffff" class="color-demo-field" />
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
  <p>{{ color }} · {{ band ?? 'none' }}</p>
</template>

<style scoped>
.color-demo-field {
  width: 12rem;
}
</style>
