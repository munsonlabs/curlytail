<script lang="ts">
import type { BlockSpec } from '@curlytail/core'

export const spec = {
  type: 'Quote',
  label: 'Pull quote',
  icon: 'i-lucide-quote',
  group: 'Stories',
  container: false,
  props: {
    words: { type: 'string', default: '', accepts: ['string'], renamedFrom: 'text' },
    by: { type: 'string', default: '', accepts: ['string'] },
  },
  tokens: [{ name: 'quote-size', default: 'var(--w-title-size)', description: 'How big a quote’s words are' }],
} satisfies BlockSpec
</script>

<script setup lang="ts">
defineOptions({ name: 'StoriesQuote' })
defineProps<{ words?: string | null; by?: string | null }>()
</script>

<template>
  <figure class="quote">
    <blockquote class="quote-words">{{ words }}</blockquote>
    <figcaption v-if="by" class="quote-by">{{ by }}</figcaption>
  </figure>
</template>

<style scoped>
.quote {
  display: flex;
  flex-direction: column;
  gap: var(--w-space-1);
  margin: 0;
  padding: var(--w-box-padding);
  border: var(--w-box-border);
  border-radius: var(--w-box-radius);
  background: var(--w-box-bg);
  box-shadow: var(--w-box-shadow);
}

.quote-words {
  margin: 0;
  font-family: var(--w-title-font);
  font-size: var(--w-quote-size);
  font-weight: var(--w-title-weight);
  line-height: var(--w-title-line-height);
}

.quote-by {
  font-size: var(--w-caption-size);
  color: var(--w-muted);
}
</style>
