<script setup lang="ts">
import { useHost } from '@curlytail/editor/host'
import { CardGridSkeleton, PageHero, SectionMark, StatusCard } from '@curlytail/pegboard'
import { useEmbedding } from '../frame/embedding'
import AskSkeleton from './AskSkeleton.vue'

// The overview's shape while it loads, so nothing moves when it arrives: a box to ask in and what to start from where a
// module asks there, the steps on the way to readers (pegboard's StatusCards, loading) where one draws them, laid out as
// they are, then the widgets' cards; with its name, the head over them too, for the frame to draw while the library's
// app is read.
defineProps<{ name?: string }>()
const host = useHost()
const asks = host.partsAt('library-ask').length > 0
const steps = host.partsAt('library-overview').length > 0
const { heroMarks } = useEmbedding()
</script>

<template>
  <PageHero v-if="name" :title="name" loading :markless="heroMarks && !heroMarks.paw">
    <template #below><div class="overview-skeleton-pills" /></template>
  </PageHero>
  <div class="overview-skeleton" aria-busy="true" aria-label="Loading the library">
    <AskSkeleton v-if="asks" :starters="4" />
    <template v-if="steps">
      <SectionMark icon="i-lucide-package" class="overview-skeleton-mark" />
      <div class="overview-skeleton-steps">
        <StatusCard v-for="step in 3" :key="step" loading />
      </div>
    </template>
    <SectionMark icon="i-lucide-layout-grid" class="overview-skeleton-mark" />
    <CardGridSkeleton label="Loading the widgets" />
  </div>
</template>

<style scoped>
.overview-skeleton-pills {
  height: 1.5rem;
}
.overview-skeleton {
  display: flex;
  flex-direction: column;
  gap: 3rem;
}
.overview-skeleton-mark {
  opacity: 0.6;
}
.overview-skeleton-steps {
  display: grid;
  gap: 0.875rem;
}
@media (min-width: 64rem) {
  .overview-skeleton-steps {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    column-gap: 2.75rem;
  }
}
</style>
