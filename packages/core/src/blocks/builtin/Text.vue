<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Text',
  container: false,
  clickable: true,
  props: {
    text: { type: 'string', default: 'Text', accepts: ['string', 'number'] },
    variant: { type: 'enum', options: ['title', 'subtitle', 'body', 'caption'], default: 'body' },
    lines: { type: 'number', default: 0 },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { blockProps, isBlank, toText } from './shared'

defineOptions({ name: 'CurlytailText' })
const props = defineProps(blockProps(spec))

const tag = computed(() => (props.variant === 'title' ? 'h3' : props.variant === 'subtitle' ? 'h4' : 'p'))
const lines = computed(() => Number(props.lines) || 0)
</script>

<template>
  <component
    :is="tag"
    v-if="!isBlank(props.text)"
    class="w-text"
    :class="[`is-${toText(props.variant)}`, { 'is-clamped': lines > 0 }]"
    :style="lines > 0 ? { WebkitLineClamp: lines } : undefined"
  >
    {{ toText(props.text) }}
  </component>
</template>

<style>
.w-text {
  margin: 0;
  overflow-wrap: anywhere;
}

.w-text.is-title {
  font-size: var(--w-title-size, 1.25rem);
  font-weight: var(--w-title-weight, 700);
}

.w-text.is-subtitle {
  font-size: var(--w-subtitle-size, 1.05rem);
  font-weight: var(--w-subtitle-weight, 600);
}

.w-text.is-caption {
  font-size: var(--w-caption-size, 0.8rem);
  color: var(--w-muted, #6b7280);
}

.w-text.is-clamped {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
