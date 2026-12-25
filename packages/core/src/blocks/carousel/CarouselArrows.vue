<script setup lang="ts">
defineOptions({ name: 'CurlytailCarouselArrows' })
defineProps<{ atStart: boolean; atEnd: boolean }>()
const emit = defineEmits<{ step: [direction: 1 | -1] }>()
</script>

<template>
  <button type="button" class="w-carousel-arrow is-prev" aria-label="Previous" :disabled="atStart" @click.stop="emit('step', -1)">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
  </button>
  <button type="button" class="w-carousel-arrow is-next" aria-label="Next" :disabled="atEnd" @click.stop="emit('step', 1)">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
  </button>
</template>

<style>
.w-carousel-arrow {
  position: absolute;
  top: 50%;
  z-index: 1;
  display: grid;
  place-items: center;
  width: var(--w-carousel-arrow-size);
  height: var(--w-carousel-arrow-size);
  padding: 0;
  translate: 0 -50%;
  border: 1px solid var(--w-border);
  border-radius: var(--w-radius-full);
  background: var(--w-surface);
  color: var(--w-text);
  box-shadow: var(--w-shadow-sm);
  cursor: pointer;
  transition: opacity 0.15s;
}

.w-carousel-arrow.is-prev {
  left: var(--w-space-2);
}

.w-carousel-arrow.is-next {
  right: var(--w-space-2);
}

/* Gone at either end, where there's nowhere to go. */
.w-carousel-arrow:disabled {
  opacity: 0;
  pointer-events: none;
}

.w-carousel-arrow:focus-visible {
  outline: 2px solid var(--w-accent);
  outline-offset: 2px;
}

.w-carousel-arrow svg {
  width: 1em;
  height: 1em;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* In the bar, plain, at its ends. */
.w-carousel-controls .w-carousel-arrow {
  height: 100%;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

.w-carousel-controls .w-carousel-arrow.is-prev {
  left: 0;
}

.w-carousel-controls .w-carousel-arrow.is-next {
  right: 0;
}
</style>
