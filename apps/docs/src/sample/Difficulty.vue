<script lang="ts">
import type { BlockSpec } from '@curlytail/core'

export const spec = {
  type: 'Difficulty',
  label: 'Difficulty',
  description: 'How hard a recipe is, as one to three dots',
  icon: 'i-lucide-chef-hat',
  group: 'Recipes',
  container: false,
  props: {
    level: { type: 'enum', options: ['easy', 'medium', 'hard'], default: 'easy', accepts: ['string'] },
  },
  tokens: [{ name: 'difficulty-dot', default: 'var(--w-accent)', description: 'A filled dot' }],
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ level?: string | null }>()
const filled = computed(() => ['easy', 'medium', 'hard'].indexOf(props.level ?? 'easy') + 1)
</script>

<template>
  <span class="difficulty" :aria-label="`${props.level ?? 'easy'} to make`">
    <span v-for="dot in 3" :key="dot" class="difficulty-dot" :class="{ 'difficulty-dot-filled': dot <= filled }" />
  </span>
</template>

<style scoped>
.difficulty {
  display: inline-flex;
  gap: var(--w-space-1);
}
.difficulty-dot {
  width: 8px;
  height: 8px;
  border-radius: var(--w-radius-full);
  background: var(--w-border);
}
.difficulty-dot-filled {
  background: var(--w-difficulty-dot);
}
</style>
