<script setup lang="ts">
import { BaseButton, BaseKbd, SectionMark, type BaseKbdProps, type BaseSize } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const VARIANTS: NonNullable<BaseKbdProps['variant']>[] = ['outline', 'soft', 'tint']
const SIZES: BaseSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Key variants" :items="VARIANTS">
      <template #item="{ item }"><BaseKbd value="K" size="md" :variant="item" /></template>
    </SpecimenRow>
    <SpecimenRow label="Key sizes" :items="SIZES">
      <template #item="{ item }"><BaseKbd value="⌘" :size="item" /></template>
    </SpecimenRow>
    <SpecimenRow label="Keys in use">
      <p class="marks-demo-hint">Press <BaseKbd value="⌘" variant="soft" /> <BaseKbd value="K" variant="soft" /> for every command.</p>
      <BaseButton color="neutral" label="Save">
        <template #trailing><BaseKbd value="⌘S" variant="tint" /></template>
      </BaseButton>
    </SpecimenRow>
    <SpecimenRow label="Section mark">
      <SectionMark icon="i-lucide-sparkles" class="marks-demo-section" />
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.marks-demo-hint {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
.marks-demo-section {
  width: 20rem;
}
</style>
