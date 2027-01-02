<script lang="ts">
import type { BlockSpec } from '@curlytail/core'

export const spec = {
  type: 'StoryFeed',
  label: 'Story feed',
  description: 'Another feed’s stories, each drawn by the library’s widget for it',
  icon: 'i-lucide-rows-3',
  group: 'Stories',
  container: false,
  props: {
    endpoint: { type: 'string', default: '', accepts: ['string'] },
    variant: { type: 'string', default: '', accepts: ['string'] },
    columns: { type: 'number', default: 1, accepts: ['number'] },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { NestedWidget } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed, ref, shallowRef, watch } from 'vue'
import { storiesFromFeed } from '../feed/feedReader'

defineOptions({ name: 'ExampleStoryFeed' })
const props = defineProps<{ endpoint?: string | null; variant?: string | null; columns?: number | null }>()

const stories = shallowRef<Story[]>([])
const loading = ref(false)
const failed = ref(false)
let asked = 0

// A newer ask's answer wins: one that comes after it is dropped.
watch(
  () => props.endpoint,
  async (endpoint) => {
    const ask = ++asked
    stories.value = []
    failed.value = false
    if (!endpoint) return
    loading.value = true
    try {
      const answer = await fetch(endpoint)
      if (!answer.ok) throw new Error(`${answer.status} from ${endpoint}`)
      const read = storiesFromFeed(await answer.json(), new URL(endpoint, globalThis.location?.href).href)
      if (ask === asked) stories.value = read
    } catch {
      if (ask === asked) failed.value = true
    } finally {
      if (ask === asked) loading.value = false
    }
  },
  { immediate: true },
)

const columns = computed(() => Math.max(1, Number(props.columns) || 1))
</script>

<template>
  <div class="story-feed" :style="{ '--story-feed-columns': columns }">
    <p v-if="loading" class="story-feed-note">Loading…</p>
    <p v-else-if="failed" class="story-feed-note">This feed couldn’t be loaded.</p>
    <NestedWidget v-for="story in stories" :key="story.id" class="story-feed-story" :data="story" :variant="variant ?? ''" />
  </div>
</template>

<style scoped>
.story-feed {
  display: grid;
  grid-template-columns: repeat(var(--story-feed-columns), minmax(0, 1fr));
  gap: var(--w-space-4);
}

.story-feed-story {
  min-width: 0;
}

.story-feed-note {
  grid-column: 1 / -1;
  margin: 0;
  font-size: var(--w-text-sm);
  opacity: 0.7;
}
</style>
