<script setup lang="ts">
import { ref } from 'vue'
import { EditorSegmented } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const SIZES = [
  { value: 'sm', label: 'S' },
  { value: 'md', label: 'M' },
  { value: 'lg', label: 'L' },
]
const ALIGNS = [
  { value: 'left', label: 'Left', icon: 'i-lucide-align-left' },
  { value: 'center', label: 'Centre', icon: 'i-lucide-align-center' },
  { value: 'right', label: 'Right', icon: 'i-lucide-align-right' },
]
const ORDERS = [
  { value: 'recent', label: 'Recent' },
  { value: 'name', label: 'Name' },
]
const size = ref('md')
const order = ref('recent')
const align = ref('left')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Items">
      <SpecimenItem label="Text"><EditorSegmented v-model="size" label="Size" :items="SIZES" /></SpecimenItem>
      <SpecimenItem label="Icons"><EditorSegmented v-model="align" label="Align" :items="ALIGNS" /></SpecimenItem>
      <SpecimenItem label="Icons only"><EditorSegmented v-model="align" label="Align, icons only" :items="ALIGNS" icons-only /></SpecimenItem>
      <SpecimenItem label="With a dot">
        <EditorSegmented v-model="size" label="Size, one set" :items="SIZES.map((item) => ({ ...item, dot: item.value === 'lg' }))" />
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="Sizes">
      <SpecimenItem label="sm"><EditorSegmented v-model="order" label="Order, small" :items="ORDERS" size="sm" /></SpecimenItem>
      <SpecimenItem label="md"><EditorSegmented v-model="order" label="Order" :items="ORDERS" size="md" /></SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="Widths">
      <SpecimenItem label="fill"
        ><EditorSegmented v-model="align" label="Align, filling" :items="ALIGNS" fill class="segmented-demo-fill"
      /></SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="States">
      <SpecimenItem label="Disabled"><EditorSegmented model-value="md" label="Size, disabled" :items="SIZES" disabled /></SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
  <p>size: {{ size }}, align: {{ align }}</p>
</template>

<style scoped>
.segmented-demo-fill {
  width: 18rem;
}
</style>
