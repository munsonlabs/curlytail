<script setup lang="ts">
import BaseSkeleton from '../../base/BaseSkeleton/BaseSkeleton.vue'
import CardGrid from '../../data/CardGrid/CardGrid.vue'
import { useLabels } from '../../../composables/useLabels'
import type { CardGridSkeletonProps } from './scripts/CardGridSkeleton.types'

withDefaults(defineProps<CardGridSkeletonProps>(), {
  cards: 6,
  heading: true,
  columns: 3,
})
const labels = useLabels()
</script>

<template>
  <section class="card-grid-skeleton" aria-busy="true" :aria-label="label ?? labels.skeletonLabel">
    <BaseSkeleton v-if="heading" class="card-grid-skeleton-heading" />
    <CardGrid :columns="columns" class="card-grid-skeleton-cards">
      <div v-for="card in cards" :key="card" class="card-grid-skeleton-card">
        <div class="card-grid-skeleton-stage">
          <div class="card-grid-skeleton-preview">
            <BaseSkeleton class="card-grid-skeleton-preview-line" />
            <BaseSkeleton class="card-grid-skeleton-preview-line" data-short />
          </div>
        </div>
        <div class="card-grid-skeleton-foot">
          <div class="card-grid-skeleton-names">
            <BaseSkeleton class="card-grid-skeleton-name" />
            <BaseSkeleton class="card-grid-skeleton-id" />
          </div>
          <BaseSkeleton class="card-grid-skeleton-button" />
        </div>
      </div>
    </CardGrid>
  </section>
</template>

<style scoped src="./styles/CardGridSkeleton.css"></style>
