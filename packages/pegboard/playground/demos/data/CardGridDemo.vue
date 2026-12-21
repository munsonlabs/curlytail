<script setup lang="ts">
import { ref } from 'vue'
import { AddCard, CardGrid, CardGridSkeleton, PreviewCard } from '@curlytail/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const opened = ref('')
const PAGES = [
  { id: 'front', name: 'Front page', line: 'What readers see first' },
  { id: 'about', name: 'About', line: 'Who makes it, and why' },
  { id: 'contact', name: 'Contact', line: 'Where to write' },
]
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Three across, and the card that makes another">
      <CardGrid class="card-grid-demo">
        <PreviewCard v-for="page in PAGES" :key="page.id" :title="page.name" :description="page.id" @open="opened = page.name">
          <div class="card-grid-demo-page">{{ page.line }}</div>
        </PreviewCard>
        <AddCard label="New page" description="Starts empty" @click="opened = 'New page'" />
      </CardGrid>
    </SpecimenRow>
    <SpecimenRow label="Four across, while they load">
      <CardGridSkeleton :columns="4" :cards="4" :heading="false" label="Loading the pages" class="card-grid-demo" />
    </SpecimenRow>
    <p class="card-grid-demo-said" aria-live="polite">{{ opened ? `Opened ${opened}` : 'Open a card' }}</p>
  </SpecimenSheet>
</template>

<style scoped>
.card-grid-demo {
  width: 60rem;
  max-width: 100%;
}
.card-grid-demo-page {
  padding: 1.5rem;
  border-radius: 1rem;
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow-lg);
  font-size: 1.125rem;
  font-weight: 600;
}
.card-grid-demo-said {
  color: var(--editor-text-muted);
  font-size: 0.8125rem;
}
</style>
