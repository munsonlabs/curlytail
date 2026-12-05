<script setup lang="ts">
import { ref } from 'vue'
import { SuggestInput } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const font = ref('Inter')
const colour = ref('#2563eb')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Type anything, or pick a suggestion">
      <SpecimenItem label="Words">
        <SuggestInput v-model="font" aria-label="Font" :items="['Inter', 'Outfit', 'Fraunces', 'JetBrains Mono']" class="suggest-demo-field" />
      </SpecimenItem>
      <SpecimenItem label="With swatches">
        <SuggestInput
          v-model="colour"
          aria-label="Colour"
          :items="['#2563eb', '#14b8a6', '#f59e0b', '#e11d48']"
          :swatch="(item) => item"
          class="suggest-demo-field"
        />
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
  <p>{{ font }}, {{ colour }}</p>
</template>

<style scoped>
.suggest-demo-field {
  width: 12rem;
}
</style>
