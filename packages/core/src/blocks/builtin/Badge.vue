<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Badge',
  container: false,
  clickable: true,
  props: {
    text: { type: 'string', default: 'Badge', accepts: ['string', 'number'] },
    tone: { type: 'enum', options: ['accent', 'neutral', 'alert'], default: 'accent', accepts: ['string'] },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { blockProps, isBlank, toText } from './shared'

defineOptions({ name: 'CurlytailBadge' })
const props = defineProps(blockProps(spec))

const tone = computed(() => (props.tone === 'neutral' || props.tone === 'alert' ? props.tone : 'accent'))
</script>

<template>
  <span v-if="!isBlank(props.text)" class="w-badge" :class="`is-${tone}`" v-text="toText(props.text)" />
</template>

<style>
.w-badge {
  align-self: flex-start;
  padding: var(--w-badge-padding);
  border-radius: var(--w-badge-radius);
  font-size: var(--w-text-xs);
  font-weight: var(--w-weight-bold);
}

.w-badge.is-accent {
  background: var(--w-accent);
  color: var(--w-accent-contrast);
}

.w-badge.is-neutral {
  background: var(--w-surface);
  color: var(--w-text);
  box-shadow: inset 0 0 0 1px var(--w-border);
}

.w-badge.is-alert {
  background: var(--w-alert);
  color: var(--w-alert-contrast);
}
</style>
