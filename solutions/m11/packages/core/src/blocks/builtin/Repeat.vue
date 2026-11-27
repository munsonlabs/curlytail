<script>
/**
 * What a Repeat is to the renderer: its children drawn once per item of the list `items` is bound to, each reading
 * `item`, and `repeat` for where it is in the list. A `limit` over 0 draws that many at most.
 */
export const spec = {
  type: 'Repeat',
  container: true,
  repeats: true,
  props: {
    items: { type: 'string', default: '', accepts: ['list'] },
    limit: { type: 'number', default: 0 },
    direction: { type: 'enum', options: ['column', 'row'], default: 'column' },
    gap: { type: 'string', default: 'var(--w-gap)' },
  },
}
</script>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  items: { type: null, default: undefined },
  limit: { type: Number, default: 0 },
  direction: { type: String, required: true },
  gap: { type: String, required: true },
})

const shown = computed(() => {
  const all = Array.isArray(props.items) ? props.items : []
  return props.limit > 0 ? all.slice(0, props.limit) : all
})
</script>

<template>
  <div v-if="shown.length" class="w-repeat" :style="{ flexDirection: direction, gap }">
    <template v-for="(item, index) in shown" :key="index">
      <slot :item="item" :index="index" :count="shown.length" />
    </template>
  </div>
</template>

<style>
.w-repeat {
  display: flex;
}
</style>
