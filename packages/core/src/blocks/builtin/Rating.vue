<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Rating',
  container: false,
  clickable: true,
  props: {
    value: { type: 'number', default: 0, accepts: ['number'] },
    max: { type: 'number', default: 5 },
    showValue: { type: 'boolean', default: false },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { blockProps, clamp } from './shared'

defineOptions({ name: 'CurlytailRating' })
const props = defineProps(blockProps(spec))

// At most ten: a max typed as 50000 would draw that many stars and hang the page.
const MOST_STARS = 10
const max = computed(() => clamp(Math.round(Number(props.max) || 5), 1, MOST_STARS))
const value = computed(() => clamp(Number(props.value) || 0, 0, max.value))
const shown = computed(() => String(Math.round(value.value * 10) / 10))
// Each star filled by as much of the value as reaches it, so 3.5 shows three and a half.
const fill = (star: number) => `${clamp(value.value - star, 0, 1) * 100}%`
</script>

<template>
  <span class="w-rating" role="img" :aria-label="`${shown} out of ${max}`">
    <span v-for="star in max" :key="star" class="w-rating-star" :style="{ '--curlytail-fill': fill(star - 1) }" aria-hidden="true">★</span>
    <span v-if="props.showValue" class="w-rating-value" aria-hidden="true" v-text="shown" />
  </span>
</template>

<style>
.w-rating {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  line-height: 1;
}

.w-rating-star {
  background: linear-gradient(90deg, var(--w-rating) var(--curlytail-fill), var(--w-border) var(--curlytail-fill));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.w-rating-value {
  margin-left: var(--w-space-1);
  color: var(--w-muted);
  font-size: var(--w-caption-size);
}
</style>
