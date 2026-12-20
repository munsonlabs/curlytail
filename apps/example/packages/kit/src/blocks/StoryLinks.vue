<script lang="ts">
import type { BlockSpec } from '@curlytail/core'

export const spec = {
  type: 'StoryLinks',
  label: 'Story links',
  description: 'The stories under a story, a list under a heading, numbered or not, each opening that story',
  icon: 'i-lucide-list-ordered',
  group: 'Stories',
  container: false,
  props: {
    stories: { type: 'string', default: '', accepts: ['list'] },
    heading: { type: 'string', default: '', accepts: ['string'] },
    numbered: { type: 'boolean', default: true },
    lines: { type: 'number', default: 2 },
  },
  events: { open: { description: 'A story tapped: its value is that story' } },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import type { Story } from 'example-bridge'
import { computed } from 'vue'

defineOptions({ name: 'ExampleStoryLinks' })
const props = defineProps<{ stories?: Story[] | string | null; heading?: string | null; numbered?: boolean | null; lines?: number | null }>()
const emit = defineEmits<{ open: [story: Story] }>()

const lines = computed(() => Number(props.lines) || 0)

// The tap stops at the row, so the card around it doesn't open its own story.
function open(story: Story, tap: MouseEvent) {
  tap.stopPropagation()
  emit('open', story)
}
</script>

<template>
  <section v-if="Array.isArray(stories) && stories.length" class="story-links">
    <p v-if="heading" class="story-links-heading">{{ heading }}</p>
    <component :is="numbered === false ? 'ul' : 'ol'" class="story-links-list" :class="{ 'is-numbered': numbered !== false }">
      <li v-for="story in stories" :key="story.id" class="story-links-item">
        <button type="button" class="story-links-link" @click="open(story, $event)">
          <span class="story-links-title" :class="{ 'is-clamped': lines > 0 }" :style="lines > 0 ? { WebkitLineClamp: lines } : undefined">{{
            story.headline
          }}</span>
        </button>
      </li>
    </component>
  </section>
</template>

<style scoped>
.story-links {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: var(--w-inset);
  color: var(--w-text);
  font-size: var(--w-body-size);
}

.story-links-heading {
  margin: 0;
  color: var(--w-eyebrow);
  font-size: var(--w-caption-size);
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

/* Said outright: a page's reset may take a list's markers away. */
.story-links-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding-inline-start: 1.25em;
  list-style: disc;
}

.story-links-list.is-numbered {
  list-style: decimal;
}

.story-links-item {
  display: list-item;
}

.story-links-item::marker {
  color: var(--w-eyebrow);
  font-weight: 700;
}

.story-links-link {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}

.story-links-title {
  font-weight: 700;
  line-height: var(--w-body-leading);
}

.story-links-title.is-clamped {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
}
</style>
