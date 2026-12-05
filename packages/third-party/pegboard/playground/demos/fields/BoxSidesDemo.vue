<script setup lang="ts">
import { computed, ref } from 'vue'
import { BoxSides, type CssStyle } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const SPACES = ['0', '0.5rem', '1rem', '2rem']
const css = ref<CssStyle>({ 'margin-top': '0', 'padding-top': '1rem', 'padding-left': '1rem' })
const declarations = computed(() =>
  Object.entries(css.value)
    .filter(([, value]) => value !== undefined)
    .map(([property, value]) => `${property}: ${value}`),
)
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Margin outside, padding inside: a side each">
      <BoxSides v-model="css" :items="SPACES" :name-of="(value) => value" class="editor-fields box-sides-demo" />
    </SpecimenRow>
  </SpecimenSheet>
  <p>{{ declarations.join('; ') }}</p>
</template>

<style scoped>
.box-sides-demo {
  width: 18rem;
}
</style>
