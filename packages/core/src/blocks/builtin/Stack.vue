<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Stack',
  container: true,
  clickable: true,
  props: {
    direction: { type: 'enum', options: ['column', 'row'], default: 'column' },
    gap: { type: 'string', default: 'var(--w-gap, 8px)' },
    align: { type: 'enum', options: ['stretch', 'start', 'center', 'end'], default: 'stretch' },
    justify: { type: 'enum', options: ['start', 'center', 'end', 'space-between'], default: 'start' },
    wrap: { type: 'boolean', default: false },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { blockProps, toFlexAlign } from './shared'

defineOptions({ name: 'CurlytailStack' })
const props = defineProps(blockProps(spec))
</script>

<template>
  <div
    class="w-stack"
    :style="{
      flexDirection: props.direction,
      gap: props.gap,
      alignItems: toFlexAlign(props.align),
      justifyContent: toFlexAlign(props.justify),
      flexWrap: props.wrap ? 'wrap' : undefined,
    }"
  >
    <slot />
  </div>
</template>

<style>
.w-stack {
  display: flex;
  min-width: 0;
}
</style>
