<script setup lang="ts">
import { ref } from 'vue'
import { StepSlider } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const SPACES = ['0', '0.25rem', '0.5rem', '1rem', '1.5rem', '2rem']
const gap = ref('1rem')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="A theme’s spacing, a step each">
      <StepSlider v-model="gap" :steps="SPACES" :name-of="(value) => value" label="Gap" class="editor-fields steps-demo-slider" />
    </SpecimenRow>
    <SpecimenRow label="What it sets">
      <div class="steps-demo-boxes" :style="{ gap }">
        <span v-for="box in 3" :key="box" class="steps-demo-box" />
      </div>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.steps-demo-slider {
  width: 18rem;
}
.steps-demo-boxes {
  display: flex;
}
.steps-demo-box {
  width: 3rem;
  height: 3rem;
  border-radius: var(--editor-radius-base);
  background: var(--editor-primary-soft);
}
</style>
