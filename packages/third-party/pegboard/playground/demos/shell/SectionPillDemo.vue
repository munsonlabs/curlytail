<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, EditorSegmented, SectionPill } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const ORDERS = [
  { value: 'recent', label: 'Recent' },
  { value: 'name', label: 'Name' },
]
const order = ref('recent')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Parts">
      <SpecimenItem label="Its name"><SectionPill label="Layouts" /></SpecimenItem>
      <SpecimenItem label="A count"><SectionPill label="Widgets" :count="12" /></SpecimenItem>
      <SpecimenItem label="None yet"><SectionPill label="Drafts" :count="0" /></SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="With a control">
      <SpecimenItem label="An order to list in">
        <SectionPill label="Libraries" :count="4" class="section-pill-demo-row">
          <template #control>
            <EditorSegmented v-model="order" label="Order" :items="ORDERS" size="md" />
          </template>
        </SectionPill>
      </SpecimenItem>
      <SpecimenItem label="A button">
        <SectionPill label="Extensions" :count="3" as="h3" class="section-pill-demo-row">
          <template #control>
            <BaseButton label="Add" icon="i-lucide-plus" color="neutral" variant="soft" size="sm" />
          </template>
        </SectionPill>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.section-pill-demo-row {
  width: 24rem;
  max-width: 100%;
}
</style>
