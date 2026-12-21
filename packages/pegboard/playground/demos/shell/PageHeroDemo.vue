<script setup lang="ts">
import { ref } from 'vue'
import { BaseBadge, BaseButton, BaseIcon, PageHero } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const shown = ref(0)
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="A page’s top">
      <SpecimenItem label="Coming in">
        <PageHero :key="shown" title="Morning" description="Pick up where you left off, or start a project.">
          <template #mark><BaseIcon name="i-lucide-sparkles" /></template>
        </PageHero>
      </SpecimenItem>
      <SpecimenItem label="Still, pills below">
        <PageHero title="Harbour Times" still>
          <template #mark><BaseIcon name="i-lucide-newspaper" /></template>
          <template #below>
            <div class="page-hero-demo-pills">
              <BaseBadge color="neutral" variant="quiet" icon="i-lucide-file-text" label="12 pages" />
              <BaseBadge color="success" variant="quiet" label="Live" />
            </div>
          </template>
        </PageHero>
      </SpecimenItem>
      <SpecimenItem label="Loading">
        <PageHero title="Harbour Times" loading>
          <template #below><div class="page-hero-demo-pills" /></template>
        </PageHero>
      </SpecimenItem>
    </SpecimenRow>
    <BaseButton label="Again" icon="i-lucide-rotate-ccw" color="neutral" variant="soft" @click="shown++" />
  </SpecimenSheet>
</template>

<style scoped>
.page-hero-demo-pills {
  display: flex;
  min-height: 1.5rem;
  gap: 0.375rem;
}
</style>
