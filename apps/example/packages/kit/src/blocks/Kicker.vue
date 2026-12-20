<script lang="ts">
import type { BlockSpec } from '@curlytail/core'

export const spec = {
  type: 'Kicker',
  label: 'Kicker',
  icon: 'i-lucide-flag',
  group: 'Stories',
  container: false,
  props: {
    text: { type: 'string', default: 'News', accepts: ['string'] },
    live: { type: 'boolean', default: false, accepts: ['boolean'] },
    opinion: { type: 'boolean', default: false, accepts: ['boolean'] },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
defineOptions({ name: 'ExampleKicker' })
defineProps<{ text?: string | null; live?: boolean | null; opinion?: boolean | null }>()
</script>

<template>
  <span v-if="text || live" class="kicker" :class="{ 'is-live': live, 'is-opinion': opinion && !live }">{{ live ? 'Live' : text }}</span>
</template>

<style scoped>
.kicker {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  color: var(--w-eyebrow);
  font-size: var(--w-kicker-size);
  font-weight: var(--w-kicker-weight);
  line-height: normal;
  letter-spacing: var(--w-kicker-tracking);
  text-transform: var(--w-kicker-case);
}

.kicker.is-opinion {
  color: var(--w-muted);
  font-family: var(--w-font-heading);
  font-style: italic;
  letter-spacing: 0.02em;
  text-transform: none;
}

.kicker.is-live {
  padding: var(--w-badge-padding);
  border-radius: var(--w-badge-radius);
  background: var(--w-alert);
  color: var(--w-alert-contrast);
  font-size: var(--w-text-xs);
  font-weight: var(--w-weight-bold);
  letter-spacing: 0.03em;
  text-transform: none;
}
</style>
