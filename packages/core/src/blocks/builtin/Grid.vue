<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Grid',
  container: true,
  clickable: true,
  props: {
    columns: { type: 'number', default: 2 },
    minWidth: { type: 'string', default: '' },
    gap: { type: 'string', default: 'var(--w-gap)' },
    align: { type: 'enum', options: ['stretch', 'start', 'center', 'end'], default: 'stretch' },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { blockProps, gridColumns, toFlexAlign } from './shared'

defineOptions({ name: 'CurlytailGrid' })
const props = defineProps(blockProps(spec))
</script>

<template>
  <div
    class="w-grid"
    :style="{ gridTemplateColumns: gridColumns(props.columns, props.minWidth), gap: props.gap, alignItems: toFlexAlign(props.align) }"
  >
    <slot />
  </div>
</template>

<style>
.w-grid {
  display: grid;
  min-width: 0;
}

/* A Repeat's items are the grid's cells. */
.w-grid > .w-repeat {
  display: contents;
}
</style>
