<script setup lang="ts">
import { Layout, pickLayout, useContextReader } from '@curlytail/core/layout'
import type { Bridge, Story } from 'example-bridge'
import { computed } from 'vue'
import type { FeedLibrary } from './library'
import { tryingIt } from './library'
import { useMoreStories } from './moreStories'
import StorySkeleton from './StorySkeleton.vue'
import StoryWidget from './StoryWidget.vue'

const props = defineProps<{ bridge: Bridge; library: FeedLibrary }>()

const { kit, definitions, layouts, placing, ready, failed, skipped, drift } = props.library
// The library's first layout whose match holds for this reader, as the first widget whose match holds draws a story.
const read = useContextReader(kit, props.bridge)
const layout = computed(() => pickLayout(layouts.value, read))
const drawing = computed(() => ready.value && !failed.value)
const trying = tryingIt()

const { end, watching, stalled, loadMore } = useMoreStories(props.bridge, drawing)
const indexOf = (story: unknown) => props.bridge.stories.indexOf(story as Story)
</script>

<template>
  <div class="timeline" :class="{ 'is-laid-out': layout }">
    <p v-if="trying && drift" class="timeline-note is-drift" role="status">
      What’s live of {{ drift.library }} was made for app version {{ drift.made }}; {{ drift.installed }} is installed here.
    </p>
    <p v-if="failed" class="timeline-note is-problem">The library didn’t load: {{ failed.message }}</p>
    <template v-if="trying">
      <p v-for="widget in skipped" :key="widget.id" class="timeline-note is-problem" :data-skipped="widget.id">
        {{ widget.name ?? widget.id }} didn’t load: {{ widget.issues.map((issue) => issue.message).join('; ') }}
      </p>
    </template>

    <template v-if="drawing">
      <Layout v-if="layout" :kit="kit" :layout="layout" :items="bridge.stories" :definitions="definitions" :placing="placing" :context="bridge">
        <template #item="{ item, place, variant }">
          <StoryWidget :story="item as Story" :index="indexOf(item)" :bridge="bridge" :library="library" :widget="place.widget" :variant="variant" />
        </template>
      </Layout>
      <div v-else class="timeline-column">
        <StoryWidget v-for="(story, index) in bridge.stories" :key="story.id" :story="story" :index="index" :bridge="bridge" :library="library" />
      </div>
    </template>

    <div v-if="!ready || bridge.loadingMore" class="timeline-column" aria-busy="true" aria-label="Loading stories">
      <StorySkeleton v-for="each in 2" :key="each" />
    </div>
    <p v-if="stalled" class="timeline-end" role="status">
      The next stories didn’t load.
      <button type="button" class="timeline-more" @click="loadMore">Try again</button>
    </p>
    <p v-else-if="drawing && bridge.more && !bridge.loadingMore && !watching" class="timeline-end">
      <button type="button" class="timeline-more" @click="loadMore">More stories</button>
    </p>
    <p v-else-if="drawing && !bridge.more && bridge.stories.length" class="timeline-end">That’s everything for now.</p>
    <div ref="end" class="timeline-sentinel"></div>
  </div>
</template>

<style scoped>
.timeline {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 36rem;
  margin-inline: auto;
}

.timeline.is-laid-out {
  max-width: 72rem;
}

.timeline-column {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.timeline-note {
  margin: 0;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 0.9rem;
}

.timeline-note.is-drift {
  background: light-dark(#fdf1d8, #3a2a08);
  color: light-dark(#7a4b00, #f5cf7a);
}

.timeline-note.is-problem {
  background: light-dark(#fbe3e3, #3a1214);
  color: light-dark(#9b1c22, #ff9c9c);
}

.timeline-end {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin: 8px 0 24px;
  font-size: 0.9rem;
  color: light-dark(#5b6576, #9aa6b8);
}

.timeline-more {
  min-height: 36px;
  padding: 0 16px;
  border: 1px solid light-dark(#d6dae1, #26354b);
  border-radius: 999px;
  background: light-dark(#ffffff, #142030);
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.timeline-sentinel {
  height: 1px;
}
</style>
