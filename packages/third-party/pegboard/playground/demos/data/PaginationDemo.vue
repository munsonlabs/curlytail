<script setup lang="ts">
import { ref } from 'vue'
import { Pagination, type BaseSize } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const SIZES: BaseSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
const page = ref(5)
const compactPage = ref(2)
const edgelessPage = ref(10)
const widePage = ref(10)
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Variants">
      <SpecimenItem :label="`Pages, on ${page} of 20`"><Pagination v-model:page="page" :total="200" label="Pages, numbered" /></SpecimenItem>
      <SpecimenItem :label="`Compact, on ${compactPage}`"
        ><Pagination v-model:page="compactPage" :total="90" variant="compact" label="Pages, compact"
      /></SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="Sizes" :items="SIZES">
      <template #item="{ item }"><Pagination :total="50" :size="item" :label="`Pages, ${item}`" /></template>
    </SpecimenRow>

    <SpecimenRow label="Pages either side">
      <SpecimenItem label="None, no edges"
        ><Pagination v-model:page="edgelessPage" :total="200" :siblings="0" :show-edges="false" label="Pages, no edges"
      /></SpecimenItem>
      <SpecimenItem label="Two"><Pagination v-model:page="widePage" :total="200" :siblings="2" label="Pages, two either side" /></SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="States">
      <SpecimenItem label="First page"><Pagination :total="40" label="Pages, at the start" /></SpecimenItem>
      <SpecimenItem label="One page"><Pagination :total="4" label="Pages, one only" /></SpecimenItem>
      <SpecimenItem label="Disabled"><Pagination :total="40" :page="2" disabled label="Pages, disabled" /></SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>
