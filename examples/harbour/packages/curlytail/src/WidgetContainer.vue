<script setup lang="ts">
import { Widget } from '@curlytail/core'
import type { HeraldStory } from 'harbour-bridge'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useHeraldStyle } from './style'

const props = defineProps<{ story: HeraldStory; index?: number; widget?: string; variant?: string }>()

const { bridge, library } = useHeraldStyle()
const { kit, definitions, load, loadFor } = library
const pinned = computed(() => (props.widget ? definitions.value.find((one) => one.id === props.widget) : undefined))

// Its widget fetched once it's a screen or so from being seen, those on the first screen at once.
const root = ref<HTMLElement>()
const near = ref(false)
let seen: IntersectionObserver | undefined
const draw = () => (props.widget ? load(props.widget) : loadFor(props.story)).catch(() => undefined).finally(() => (near.value = true))
onMounted(() => {
  if (typeof IntersectionObserver === 'undefined') return void draw()
  seen = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return
      seen?.disconnect()
      void draw()
    },
    { rootMargin: '900px 0px' },
  )
  seen.observe(root.value!)
})
onBeforeUnmount(() => seen?.disconnect())
</script>

<template>
  <div ref="root" class="widget-container" :class="{ 'is-waiting': !near }" :data-story="story.id">
    <Widget
      v-if="near"
      :kit="kit"
      :definition="pinned"
      :definitions="definitions"
      :data="story"
      :index="index ?? 0"
      :context="bridge"
      :variant="variant"
    />
  </div>
</template>

<style scoped>
.widget-container {
  height: 100%;
}

/* A widget fills its place in a row of the layout, so a short card leaves no gap under it. */
.widget-container > :deep(.w-root) {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.widget-container > :deep(.w-root > *) {
  flex: 1;
}

.widget-container.is-waiting {
  min-height: 14rem;
}
</style>
