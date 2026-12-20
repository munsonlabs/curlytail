<script lang="ts">
import type { BlockSpec } from '@curlytail/core'

export const spec = {
  type: 'StoryHeadline',
  label: 'Story headline',
  description: 'A story’s headline, dimmed once the reader has opened it',
  icon: 'i-lucide-heading',
  group: 'Stories',
  container: false,
  props: {
    title: { type: 'string', default: '', accepts: ['string'] },
    read: { type: 'boolean', default: false, accepts: ['boolean'] },
    lines: { type: 'number', default: 0 },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { sanitizeHtml } from '@curlytail/core'
import { computed } from 'vue'

defineOptions({ name: 'ExampleStoryHeadline' })
const props = defineProps<{ title?: string | null; read?: boolean | null; lines?: number | null }>()

const markup = computed(() => sanitizeHtml(String(props.title ?? '')))
const lines = computed(() => Number(props.lines) || 0)
</script>

<template>
  <h3
    v-if="title"
    class="story-headline"
    :class="{ 'is-read': read, 'is-clamped': lines > 0 }"
    :style="lines > 0 ? { WebkitLineClamp: lines } : undefined"
    v-html="markup"
  />
</template>

<style scoped>
.story-headline {
  margin: 0;
  overflow-wrap: anywhere;
  color: var(--w-text);
  font-family: var(--w-title-font);
  font-size: var(--w-title-size);
  font-weight: var(--w-title-weight);
  line-height: var(--w-title-leading);
}

.story-headline.is-read {
  opacity: var(--w-visited-opacity);
}

.story-headline.is-clamped {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
}
</style>
