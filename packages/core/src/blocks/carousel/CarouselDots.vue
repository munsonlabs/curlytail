<script setup lang="ts">
defineOptions({ name: 'CurlytailCarouselDots' })
defineProps<{ count: number; current: number }>()
const emit = defineEmits<{ go: [index: number] }>()
</script>

<template>
  <div class="w-carousel-dots">
    <button
      v-for="index in count"
      :key="index"
      type="button"
      class="w-carousel-dot"
      :class="{ 'is-current': current === index - 1 }"
      :aria-label="`Slide ${index} of ${count}`"
      :aria-current="current === index - 1 ? 'true' : undefined"
      @click.stop="emit('go', index - 1)"
    />
  </div>
</template>

<style>
.w-carousel-dots {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--w-carousel-dot-gap);
}

.w-carousel-dot {
  width: var(--w-carousel-dot-size);
  height: var(--w-carousel-dot-size);
  padding: 0;
  border: 0;
  border-radius: var(--w-radius-full);
  background: var(--w-carousel-dot);
  cursor: pointer;
  transition: background 0.3s;
}

.w-carousel-dot.is-current {
  background: var(--w-carousel-dot-current);
}

.w-carousel-dot:focus-visible {
  outline: 2px solid var(--w-accent);
  outline-offset: 2px;
}
</style>
