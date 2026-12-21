<script setup lang="ts">
import { useHost } from '@curlytail/editor/host'
import { BaseSkeleton, CardGridSkeleton, SectionMark } from '@curlytail/pegboard'
import AskSkeleton from './AskSkeleton.vue'

// The overview's shape while it loads, so nothing moves when it arrives: a box to ask in and what to start from where a
// module asks there, the steps on the way to readers where one draws them, then the widgets' cards; with its name, the
// head over them too, for the frame to draw while the library's app is read.
defineProps<{ name?: string }>()
const host = useHost()
const asks = host.partsAt('library-ask').length > 0
const steps = host.partsAt('library-overview').length > 0
</script>

<template>
  <section v-if="name" class="overview-skeleton-hero">
    <BaseSkeleton class="overview-skeleton-paw" />
    <h1 class="overview-skeleton-title">{{ name }}</h1>
    <div class="overview-skeleton-pills" />
  </section>
  <div class="overview-skeleton" aria-busy="true" aria-label="Loading the library">
    <AskSkeleton v-if="asks" :starters="4" />
    <template v-if="steps">
      <SectionMark icon="i-lucide-package" class="overview-skeleton-mark" />
      <div class="overview-skeleton-steps">
        <div v-for="step in 3" :key="step" class="overview-skeleton-step">
          <BaseSkeleton class="overview-skeleton-step-name" />
          <BaseSkeleton class="overview-skeleton-step-title" />
          <BaseSkeleton class="overview-skeleton-step-detail" />
          <BaseSkeleton class="overview-skeleton-button overview-skeleton-step-button" />
        </div>
      </div>
    </template>
    <SectionMark icon="i-lucide-layout-grid" class="overview-skeleton-mark" />
    <CardGridSkeleton label="Loading the widgets" />
  </div>
</template>

<style scoped>
.overview-skeleton-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.overview-skeleton-paw {
  width: 3rem;
  height: 3rem;
  margin-bottom: 0.75rem;
  border-radius: 50%;
}
.overview-skeleton-title {
  font-size: 2.5rem;
  line-height: 3rem;
  font-weight: 800;
  letter-spacing: -0.035em;
}
.overview-skeleton-pills {
  height: 1.5rem;
  margin-top: 0.75rem;
}
.overview-skeleton {
  display: flex;
  flex-direction: column;
  gap: 3rem;
}
.overview-skeleton-button {
  width: 5.5rem;
  height: 1.75rem;
  border-radius: var(--editor-radius-control);
}
.overview-skeleton-mark {
  opacity: 0.6;
}
.overview-skeleton-steps {
  display: grid;
  gap: 0.875rem;
}
.overview-skeleton-step {
  display: flex;
  height: 12rem;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem 1.125rem 0.875rem;
  border-radius: 1.125rem;
  background: var(--editor-surface);
  box-shadow: inset 0 0 0 1px var(--editor-border);
}
.overview-skeleton-step-name {
  width: 4rem;
  height: 0.75rem;
}
.overview-skeleton-step-title {
  width: 9rem;
  height: 1.375rem;
  margin-top: 0.25rem;
}
.overview-skeleton-step-detail {
  width: 14rem;
  max-width: 90%;
  height: 0.75rem;
}
.overview-skeleton-step-button {
  width: 5rem;
  margin-top: auto;
  margin-inline-start: auto;
}
@media (min-width: 64rem) {
  .overview-skeleton-steps {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    column-gap: 2.75rem;
  }
}
</style>
