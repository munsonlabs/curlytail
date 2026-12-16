<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Region',
  container: true,
  props: {
    gap: { type: 'string', default: 'var(--w-gap)' },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { blockProps } from '../builtin/shared'

defineOptions({ name: 'CurlytailRegion' })
const props = defineProps(blockProps(spec))
</script>

<template>
  <div v-if="$slots.default" class="w-region" :style="{ gap: props.gap }">
    <slot />
  </div>
</template>

<style>
.w-region {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
</style>
