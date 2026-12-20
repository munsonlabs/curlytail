<script lang="ts">
import type { BlockSpec } from '@curlytail/core'

export const spec = {
  type: 'StoryFlashes',
  label: 'Story flashes',
  description: 'A story’s flashes still showing, such as Breaking or a deal, as chips',
  icon: 'i-lucide-zap',
  group: 'Stories',
  container: false,
  props: {
    flashes: { type: 'string', default: '', accepts: ['list'] },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
defineOptions({ name: 'ExampleStoryFlashes' })
defineProps<{ flashes?: { key: string; text: string }[] | string | null }>()
</script>

<template>
  <div v-if="Array.isArray(flashes) && flashes.length" class="story-flashes">
    <span v-for="flash in flashes" :key="flash.key" class="story-flash" :data-flash="flash.key">{{ flash.text }}</span>
  </div>
</template>

<style scoped>
.story-flashes {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  font-size: var(--w-text-xs);
}

.story-flash {
  padding: 0 10px;
  border-radius: var(--w-chip-radius);
  background: var(--w-chip-bg);
  color: var(--w-chip-text);
  line-height: 24px;
  text-transform: uppercase;
}
</style>
