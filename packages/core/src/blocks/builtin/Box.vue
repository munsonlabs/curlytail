<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Box',
  container: true,
  clickable: true,
  props: {
    direction: { type: 'enum', options: ['column', 'row'], default: 'column' },
    gap: { type: 'string', default: 'var(--w-gap)' },
    align: { type: 'enum', options: ['stretch', 'start', 'center', 'end'], default: 'stretch' },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { blockProps, toFlexAlign } from './shared'

defineOptions({ name: 'CurlytailBox' })
const props = defineProps(blockProps(spec))
</script>

<template>
  <div class="w-box" :style="{ flexDirection: props.direction, gap: props.gap, alignItems: toFlexAlign(props.align) }">
    <slot />
  </div>
</template>

<style>
.w-box {
  display: flex;
  min-width: 0;
  padding: var(--w-box-padding);
  border: var(--w-box-border);
  border-radius: var(--w-box-radius);
  background: var(--w-box-bg);
  box-shadow: var(--w-box-shadow);
}
</style>
