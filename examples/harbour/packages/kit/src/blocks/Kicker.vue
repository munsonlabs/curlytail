<script lang="ts">
import type { BlockSpec } from '@curlytail/core'

export const spec = {
  type: 'Kicker',
  label: 'Kicker',
  icon: 'i-lucide-flag',
  group: 'Herald',
  container: false,
  props: {
    text: { type: 'string', default: 'News', accepts: ['string'] },
    live: { type: 'boolean', default: false, accepts: ['boolean'] },
    opinion: { type: 'boolean', default: false, accepts: ['boolean'] },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
defineOptions({ name: 'HeraldKicker' })
defineProps<{ text?: string | null; live?: boolean | null; opinion?: boolean | null }>()
</script>

<template>
  <span v-if="text || live" class="kicker" :class="{ 'is-live': live, 'is-opinion': opinion && !live }">{{ live ? 'Live' : text }}</span>
</template>

<style scoped>
.kicker {
  display: inline-flex;
  align-items: center;
  gap: var(--w-space-1);
  align-self: flex-start;
  color: var(--w-accent);
  font-size: var(--w-text-xs);
  font-weight: var(--w-weight-bold);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.kicker.is-opinion {
  color: var(--w-muted);
  font-family: var(--w-font-heading);
  font-style: italic;
  letter-spacing: 0.02em;
  text-transform: none;
}

.kicker.is-live {
  color: var(--w-alert);
}

.kicker.is-live::before {
  content: '';
  width: 7px;
  height: 7px;
  border-radius: var(--w-radius-full);
  background: currentColor;
  animation: kicker-pulse 1.6s ease-in-out infinite;
}

@keyframes kicker-pulse {
  50% {
    opacity: 0.35;
  }
}

@media (prefers-reduced-motion: reduce) {
  .kicker.is-live::before {
    animation: none;
  }
}
</style>
