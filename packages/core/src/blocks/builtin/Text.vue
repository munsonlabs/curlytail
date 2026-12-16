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
    html: { type: 'boolean', default: false },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { sanitizeHtml } from './html'
import { blockProps, isBlank, toText } from './shared'

defineOptions({ name: 'CurlytailText' })
const props = defineProps(blockProps(spec))

const tag = computed(() => (props.variant === 'title' ? 'h3' : props.variant === 'subtitle' ? 'h4' : 'p'))
const lines = computed(() => Number(props.lines) || 0)
const content = computed(() => (props.html ? { innerHTML: sanitizeHtml(toText(props.text)) } : { textContent: toText(props.text) }))
</script>

<template>
  <component
    :is="tag"
    v-if="!isBlank(props.text)"
    class="w-text"
    :class="[`is-${toText(props.variant)}`, { 'is-clamped': lines > 0 }]"
    :style="lines > 0 ? { WebkitLineClamp: lines } : undefined"
    v-bind="content"
  />
</template>

<style>
.w-text {
  margin: 0;
  overflow-wrap: anywhere;
}

.w-text.is-title {
  font-family: var(--w-title-font);
  font-size: var(--w-title-size);
  font-weight: var(--w-title-weight);
  line-height: var(--w-title-line-height);
}

.w-text.is-subtitle {
  font-size: var(--w-subtitle-size);
  font-weight: var(--w-subtitle-weight);
}

.w-text.is-caption {
  font-size: var(--w-caption-size);
  color: var(--w-muted);
}

.w-text.is-clamped {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
