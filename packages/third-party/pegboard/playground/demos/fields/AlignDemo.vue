<script setup lang="ts">
import { ref } from 'vue'
import { AlignGrid, type Alignment } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const align = ref<Alignment>({ x: 'center', y: 'start' })
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Click where it sits">
      <SpecimenItem label="AlignGrid"><AlignGrid v-model="align" label="Content alignment" /></SpecimenItem>
      <SpecimenItem label="What it sets">
        <div class="align-demo-box" :style="{ justifyItems: align.x, alignItems: align.y }"><span class="align-demo-content" /></div>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
  <p>x: {{ align.x }}, y: {{ align.y }}</p>
</template>

<style scoped>
.align-demo-box {
  display: grid;
  width: 6rem;
  height: 6rem;
  padding: 0.5rem;
  border-radius: var(--editor-radius-base);
  background: var(--editor-field);
  box-shadow: inset 0 0 0 1px var(--editor-border);
}
.align-demo-content {
  min-width: 1.5rem;
  min-height: 1.5rem;
  border-radius: var(--editor-radius-control);
  background: var(--editor-primary);
}
</style>
