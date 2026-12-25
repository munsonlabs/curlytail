<script setup lang="ts">
import { Widget } from '@curlytail/core'
import type { Bridge, Story } from 'example-bridge'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { PageLibrary } from './library'
import { watchNear } from './near'
import StorySkeleton from './StorySkeleton.vue'

const props = defineProps<{ story: Story; index: number; bridge: Bridge; library: PageLibrary; widget?: string; variant?: string }>()

const { kit, definitions, load, loadFor, pick, heightFor } = props.library
const pinned = computed(() => (props.widget ? definitions.value.find((one) => one.id === props.widget) : undefined))

// Its widget fetched once it's a screen or so from being seen, those on the first screen at once; one that didn't
// load is the loader's to say, and the story draws its own way.
const root = ref<HTMLElement>()
const loaded = ref(false)
let stop: (() => void) | undefined
const loadWidget = () => (props.widget ? load(props.widget) : loadFor(props.story)).catch(() => undefined).finally(() => (loaded.value = true))
onMounted(() => {
  stop = watchNear(root.value!, (seen) => {
    if (!seen) return
    stop?.()
    void loadWidget()
  })
  if (!stop) void loadWidget()
})
onBeforeUnmount(() => stop?.())

// One whose widget is in already is drawn at once, never through a skeleton.
const wanted = computed(() => props.widget ?? pick(props.story))
const drawable = computed(() => loaded.value || definitions.value.some((one) => one.id === wanted.value))

const width = ref(0)
onMounted(() => (width.value = root.value!.clientWidth))
const skeletonHeight = computed(() => (wanted.value && width.value ? heightFor(wanted.value, width.value) : undefined))
</script>

<template>
  <div ref="root" class="story-widget" :data-story="story.id">
    <Widget
      v-if="drawable"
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
    <StorySkeleton v-else :height="skeletonHeight" />
  </div>
</template>

<style scoped>
.story-widget-plain {
  display: flex;
  flex-direction: column;
  gap: 6px;
  box-sizing: border-box;
  padding: 12px;
  border: 1px dashed var(--app-line);
  border-radius: 12px;
}

.story-widget-kind {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--app-muted);
}

.story-widget-headline {
  margin: 0;
  font-size: 1.05rem;
}
</style>
