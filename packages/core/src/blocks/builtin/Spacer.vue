<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Spacer',
  container: false,
  props: {
    size: { type: 'string', default: 'var(--w-space-2, 8px)' },
    grow: { type: 'boolean', default: false },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { blockProps, toText } from './shared'

defineOptions({ name: 'CurlytailSpacer' })
const props = defineProps(blockProps(spec))
</script>

<template>
  <div class="w-spacer" :style="props.grow ? { flex: '1 1 auto' } : { flex: `0 0 ${toText(props.size)}` }" />
</template>
