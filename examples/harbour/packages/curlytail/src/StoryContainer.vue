<script setup lang="ts">
import { Layout, pickLayout, useContextReader } from '@curlytail/core/layout'
import type { Drift } from '@curlytail/releases/channels'
import type { HeraldStory } from 'harbour-bridge'
import { computed, onBeforeUnmount, shallowRef } from 'vue'
import { tryingIt, useHeraldStyle } from './style'
import WidgetContainer from './WidgetContainer.vue'

defineProps<{ stories: readonly HeraldStory[] }>()

const { bridge, library } = useHeraldStyle()
const { kit, definitions, layouts, placing, ready, failed } = library
// The library's first layout whose match holds for this reader, as the first widget whose match holds draws a story.
const read = useContextReader(kit, bridge)
const front = computed(() => pickLayout(layouts.value, read))

const trying = tryingIt()
const drift = shallowRef<Drift | null>(null)
const heard = (event: Event) => (drift.value = (event as CustomEvent<Drift | null>).detail)
addEventListener('curlytail:drift', heard)
onBeforeUnmount(() => removeEventListener('curlytail:drift', heard))
</script>

<template>
  <div class="story-container" :class="{ 'is-laid-out': front }">
    <p v-if="trying && drift" class="story-container-note is-drift" role="status">
      What’s live of {{ drift.library }} was made for app version {{ drift.made }}; {{ drift.installed }} is installed here.
    </p>
    <p v-if="trying && failed" class="story-container-note is-problem">The library didn’t load: {{ failed.message }}</p>
    <template v-if="ready && !failed">
      <Layout v-if="front" :kit="kit" :layout="front" :items="stories" :definitions="definitions" :placing="placing" :context="bridge">
        <template #item="{ item, place, variant }">
          <WidgetContainer :story="item as HeraldStory" :index="stories.indexOf(item as HeraldStory)" :widget="place.widget" :variant="variant" />
        </template>
      </Layout>
      <WidgetContainer v-for="(story, index) in stories" v-else :key="story.id" :story="story" :index="index" />
    </template>
  </div>
</template>

<style scoped>
.story-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 36rem;
  margin-inline: auto;
}

.story-container.is-laid-out {
  max-width: 72rem;
}

.story-container-note {
  margin: 0;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 0.9rem;
}

.story-container-note.is-drift {
  background: light-dark(#fdf1d8, #3a2a08);
  color: light-dark(#7a4b00, #f5cf7a);
}

.story-container-note.is-problem {
  background: light-dark(#fbe3e3, #3a1214);
  color: light-dark(#9b1c22, #ff9c9c);
}
</style>
