<script setup lang="ts">
import { Widget } from '@curlytail/core'
import type { Definition, Kit, SchemePreference } from '@curlytail/core'
import type { Story } from 'stories-kit'
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps<{
  story: Story
  index: number
  kit: Kit
  definitions: readonly Definition[]
  loadFor: (story: Story) => Promise<unknown>
  context: unknown
  scheme: SchemePreference
  variant?: string
}>()

// Its widget fetched once it's a screen or so from being seen: those on the first screen at once.
const root = ref<HTMLElement>()
const near = ref(false)
let seen: IntersectionObserver | undefined
// A widget that didn't load is the loader's to say: the story draws its own way.
const show = () =>
  props
    .loadFor(props.story)
    .catch(() => undefined)
    .finally(() => (near.value = true))
onMounted(() => {
  if (typeof IntersectionObserver === 'undefined') return void show()
  seen = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return
      seen?.disconnect()
      void show()
    },
    { rootMargin: '1000px 0px' },
  )
  seen.observe(root.value!)
})
onBeforeUnmount(() => seen?.disconnect())
</script>

<template>
  <div ref="root" class="lazy-story" :class="{ 'is-waiting': !near }" :data-story="story.id">
    <Widget v-if="near" :kit="kit" :definitions="definitions" :data="story" :index="index" :context="context" :scheme="scheme" :variant="variant">
      <template #fallback>
        <article class="lazy-story-plain">
          <span class="lazy-story-kind">{{ story.type }}</span>
          <h3 class="lazy-story-title">{{ story.title ?? story.id }}</h3>
        </article>
      </template>
    </Widget>
  </div>
</template>

<style scoped>
.lazy-story {
  height: 100%;
}

/* A widget fills its place in a row of the layout, so a short card leaves no gap under it. */
.lazy-story > :deep(.w-root) {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.lazy-story > :deep(.w-root > *) {
  flex: 1;
}

.lazy-story.is-waiting {
  min-height: 12rem;
}

.lazy-story-plain {
  display: flex;
  flex-direction: column;
  gap: 6px;
  height: 100%;
  box-sizing: border-box;
  padding: 12px;
  border: 1px dashed light-dark(#d4d4d8, #3f3f46);
  border-radius: 12px;
}

.lazy-story-kind {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: light-dark(#71717a, #a1a1aa);
}

.lazy-story-title {
  margin: 0;
  font-size: 1.05rem;
}
</style>
