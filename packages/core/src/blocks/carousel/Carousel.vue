<script lang="ts">
import type { BlockSpec } from '../../types'
import { ARROWS_AT } from './carousel'

export const spec = {
  type: 'Carousel',
  container: true,
  clickable: true,
  props: {
    itemWidth: { type: 'string', default: 'var(--w-carousel-item-width)' },
    gap: { type: 'string', default: 'var(--w-carousel-gap)' },
    snap: { type: 'boolean', default: true },
    arrows: { type: 'boolean', default: false },
    dots: { type: 'boolean', default: false, accepts: ['boolean'] },
    arrowsAt: { type: 'enum', options: [...ARROWS_AT], default: 'auto', accepts: ['string'] },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import CarouselArrows from './CarouselArrows.vue'
import CarouselDots from './CarouselDots.vue'
import { carouselControls } from './carousel'
import { blockProps } from '../builtin/shared'
import { useCarousel } from './useCarousel'

defineOptions({ name: 'CurlytailCarousel' })
const props = defineProps(blockProps(spec))

const row = useTemplateRef<HTMLElement>('row')
const { count, current, atStart, atEnd, step, goTo } = useCarousel(row)
const controls = computed(() => carouselControls(props))
</script>

<template>
  <div class="w-carousel">
    <div
      ref="row"
      class="w-carousel-row"
      :class="{ 'is-snapping': props.snap }"
      :style="{ gap: props.gap, '--curlytail-item-width': props.itemWidth }"
    >
      <slot />
    </div>
    <CarouselArrows v-if="controls.overRow" :at-start="atStart" :at-end="atEnd" @step="step" />
    <div v-if="controls.bar && count > 1" class="w-carousel-controls">
      <CarouselArrows v-if="controls.arrowsInBar" :at-start="atStart" :at-end="atEnd" @step="step" />
      <CarouselDots v-if="controls.dots" :count="count" :current="current" @go="goTo" />
    </div>
  </div>
</template>

<style>
.w-carousel {
  position: relative;
  min-width: 0;
}

.w-carousel-row {
  display: flex;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
  /* In from its edges by the inset, and snapping to it, so the first slide lines up with what's above. */
  padding-inline: var(--w-carousel-inset);
  scroll-padding-inline: var(--w-carousel-inset);
}

.w-carousel-row::-webkit-scrollbar {
  display: none;
}

/* A Repeat's items are the carousel's slides. */
.w-carousel-row > .w-repeat {
  display: contents;
}

.w-carousel-row > :not(.w-repeat),
.w-carousel-row > .w-repeat > * {
  flex: 0 0 var(--curlytail-item-width);
  min-width: 0;
}

.w-carousel-row.is-snapping {
  scroll-snap-type: x mandatory;
}

.w-carousel-row.is-snapping > :not(.w-repeat),
.w-carousel-row.is-snapping > .w-repeat > * {
  scroll-snap-align: start;
}

.w-carousel-controls {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: var(--w-carousel-controls-height);
  padding-inline: var(--w-carousel-controls-height);
  background: var(--w-carousel-controls-bg);
}
</style>
