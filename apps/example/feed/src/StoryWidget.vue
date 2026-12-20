<script setup lang="ts">
import { Widget } from '@curlytail/core'
import type { Bridge, Story } from 'example-bridge'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { FeedLibrary } from './library'
import { watchNear } from './near'
import StorySkeleton from './StorySkeleton.vue'

const props = defineProps<{ story: Story; index: number; bridge: Bridge; library: FeedLibrary; widget?: string; variant?: string }>()

const { kit, definitions, load, loadFor } = props.library
const pinned = computed(() => (props.widget ? definitions.value.find((one) => one.id === props.widget) : undefined))

// Its widget fetched once it's a screen or so from being seen, those on the first screen at once; one that didn't
// load is the loader's to say, and the story draws its own way.
const root = ref<HTMLElement>()
const loaded = ref(false)
let stop: (() => void) | undefined
const draw = () => (props.widget ? load(props.widget) : loadFor(props.story)).catch(() => undefined).finally(() => (loaded.value = true))
onMounted(() => {
  stop = watchNear(root.value!, (seen) => {
    if (!seen) return
    stop?.()
    void draw()
  })
  if (!stop) void draw()
})
onBeforeUnmount(() => stop?.())
</script>

<template>
  <div ref="root" class="story-widget" :data-story="story.id">
    <Widget
      v-if="loaded"
      :kit="kit"
      :definition="pinned"
      :definitions="definitions"
      :data="story"
      :index="index"
      :context="bridge"
      :variant="variant"
    >
      <template #fallback>
        <article class="story-widget-plain">
          <span class="story-widget-kind">{{ story.kind }}</span>
          <h3 class="story-widget-headline">{{ story.headline }}</h3>
        </article>
      </template>
    </Widget>
    <StorySkeleton v-else />
  </div>
</template>

<style scoped>
.story-widget {
  height: 100%;
}

/* A widget fills its place in a row of the layout, so a short card leaves no gap under it. */
.story-widget > :deep(.w-root) {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.story-widget > :deep(.w-root > *) {
  flex: 1;
}

.story-widget-plain {
  display: flex;
  flex-direction: column;
  gap: 6px;
  height: 100%;
  box-sizing: border-box;
  padding: 12px;
  border: 1px dashed light-dark(#d4d4d8, #3f3f46);
  border-radius: 12px;
}

.story-widget-kind {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: light-dark(#71717a, #a1a1aa);
}

.story-widget-headline {
  margin: 0;
  font-size: 1.05rem;
}
</style>
