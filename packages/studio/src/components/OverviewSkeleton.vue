<script setup lang="ts">
import { useHost } from '@curlytail/editor/host'
import { BaseSkeleton, CardGridSkeleton, SectionMark } from '@curlytail/pegboard'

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
    <div v-if="asks" class="overview-skeleton-ask">
      <div class="overview-skeleton-box">
        <BaseSkeleton class="overview-skeleton-line" />
        <div class="overview-skeleton-box-foot">
          <BaseSkeleton class="overview-skeleton-modes" />
          <BaseSkeleton class="overview-skeleton-button" />
        </div>
      </div>
      <div class="overview-skeleton-starters">
        <div v-for="starter in 4" :key="starter" class="overview-skeleton-starter">
          <BaseSkeleton class="overview-skeleton-starter-icon" />
          <span class="overview-skeleton-starter-title"><BaseSkeleton class="overview-skeleton-starter-bar" /></span>
          <span class="overview-skeleton-starter-lines">
            <BaseSkeleton class="overview-skeleton-starter-bar" />
            <BaseSkeleton class="overview-skeleton-starter-bar overview-skeleton-starter-bar-short" />
          </span>
        </div>
      </div>
    </div>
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
.overview-skeleton-ask {
  width: 100%;
  max-width: 40rem;
  margin-inline: auto;
}
.overview-skeleton-box {
  display: flex;
  min-height: 8.8125rem;
  flex-direction: column;
  justify-content: space-between;
  padding: 0.75rem;
  border-radius: 1rem;
  background: var(--editor-surface);
  box-shadow: 0 0 0 1.5px var(--editor-border);
}
.overview-skeleton-line {
  width: 24rem;
  max-width: 80%;
  height: 0.875rem;
}
.overview-skeleton-box-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.overview-skeleton-modes {
  width: 13rem;
  height: 1.75rem;
  border-radius: var(--editor-radius-control);
}
.overview-skeleton-button {
  width: 5.5rem;
  height: 1.75rem;
  border-radius: var(--editor-radius-control);
}
.overview-skeleton-starters {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  margin-top: 1.25rem;
}
/* A starter's own sizes (pegboard's PromptStarters): its padding, icon, a line of title and two of description. */
.overview-skeleton-starter {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 1rem 0.875rem 0.9375rem;
  border-radius: 1rem;
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow);
}
.overview-skeleton-starter-icon {
  width: 2.25rem;
  height: 2.25rem;
  margin-bottom: 0.375rem;
  border-radius: 0.75rem;
}
.overview-skeleton-starter-title,
.overview-skeleton-starter-lines {
  display: flex;
  width: 85%;
  flex-direction: column;
  align-items: center;
  justify-content: space-around;
}
.overview-skeleton-starter-title {
  height: 1lh;
  font-size: 0.8125rem;
  line-height: 1.4;
}
.overview-skeleton-starter-lines {
  height: 2lh;
  font-size: 0.71875rem;
  line-height: 1.35;
}
.overview-skeleton-starter-bar {
  width: 100%;
  height: 0.625rem;
}
.overview-skeleton-starter-title .overview-skeleton-starter-bar {
  width: 80%;
}
.overview-skeleton-starter-bar-short {
  width: 70%;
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
@media (min-width: 40rem) {
  .overview-skeleton-starters {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
@media (min-width: 64rem) {
  .overview-skeleton-steps {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    column-gap: 2.75rem;
  }
}
</style>
