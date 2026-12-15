<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Repeat',
  container: true,
  repeats: true,
  props: {
    items: { type: 'string', default: '', accepts: ['list'] },
    limit: { type: 'number', default: 0 },
    direction: { type: 'enum', options: ['column', 'row'], default: 'column' },
    gap: { type: 'string', default: 'var(--w-gap, 8px)' },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { keyedItems } from '../../render/keyedItems'
import { blockProps } from './shared'

defineOptions({ name: 'CurlytailRepeat' })
const props = defineProps(blockProps(spec))
defineSlots<{ default(props: { item: unknown; index: number; count: number }): unknown }>()

const shown = computed((): unknown[] => {
  const all: unknown[] = Array.isArray(props.items) ? props.items : []
  const limit = Number(props.limit) || 0
  return limit > 0 ? all.slice(0, limit) : all
})
</script>

<template>
  <div v-if="shown.length" class="w-repeat" :style="{ flexDirection: props.direction, gap: props.gap }">
    <template v-for="({ item, key }, index) in keyedItems(shown)" :key="key">
      <slot :item="item" :index="index" :count="shown.length" />
    </template>
  </div>
</template>

<style>
.w-repeat {
  display: flex;
  min-width: 0;
}
</style>
