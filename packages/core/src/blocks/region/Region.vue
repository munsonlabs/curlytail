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

<!-- Empty, it's still drawn, taking no room: a page the studio frames on its drafts shows it as a place to drop. -->
<template>
  <div class="w-region" :class="{ 'is-empty': !$slots.default }" :style="{ gap: props.gap }">
    <slot />
  </div>
</template>

<style>
.w-region {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.w-region.is-empty {
  display: none;
}
</style>
