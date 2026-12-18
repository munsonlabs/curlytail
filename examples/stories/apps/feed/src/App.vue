<script setup lang="ts">
import type { SchemePreference } from '@curlytail/core'
import { Layout, pickLayout, useContextReader } from '@curlytail/core/layout'
import { webviewPageAt } from '@curlytail/releases/channels'
import { samples } from 'stories-kit'
import type { Story } from 'stories-kit'
import { computed, ref, watchEffect } from 'vue'
import { INSTALL, tryingIt } from './install'
import LazyStory from './LazyStory.vue'
import { libraryAsked, useFeedLibrary } from './library'
import { createReader } from './reader'

const props = withDefaults(defineProps<{ openPage?: (address: string) => void }>(), {
  openPage: (address: string) => globalThis.location.assign(address),
})

const { kit, definitions, layouts, placing, loadFor, failed, skipped, ready, drift } = useFeedLibrary()

// A story opens on its page, the install's story page; with none installed, the feed says which it would open.
const opened = ref<Story>()
const { library, preview } = libraryAsked()
function open(story: Story) {
  const page = webviewPageAt('story-page', { install: INSTALL, library, params: { story: story.id }, preview })
  if (page) props.openPage(page)
  else opened.value = story
}
const { context, tab, shown, savedCount } = createReader(samples, open)
// The library's first layout whose match holds for this reader, as the first widget whose match holds draws a story.
const readContext = useContextReader(kit, context)
const home = computed(() => pickLayout(layouts.value, readContext))

const laidOut = computed(() => tab.value === 'latest' && !!home.value)
const scheme = ref<SchemePreference>('auto')
watchEffect(() => (document.documentElement.style.colorScheme = scheme.value === 'auto' ? '' : scheme.value))
</script>

<template>
  <div class="feed" :class="{ 'is-wide': laidOut }">
    <header class="feed-head">
      <div class="feed-bar">
        <h1 class="feed-title">Stories</h1>
        <div class="feed-tabs" role="tablist" aria-label="Stories">
          <button type="button" role="tab" class="feed-tab" :aria-selected="tab === 'latest'" @click="tab = 'latest'">Latest</button>
          <button type="button" role="tab" class="feed-tab" :aria-selected="tab === 'saved'" @click="tab = 'saved'">
            Saved<span v-if="savedCount" class="feed-count">{{ savedCount }}</span>
          </button>
        </div>
        <button type="button" class="feed-subscribe" :aria-pressed="context.subscriber" @click="context.subscriber = !context.subscriber">
          {{ context.subscriber ? 'Subscribed' : 'Subscribe' }}
        </button>
        <select v-model="scheme" class="feed-scheme" aria-label="Scheme">
          <option value="auto">Device</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </div>
    </header>

    <main class="feed-main">
      <p v-if="drift && tryingIt()" class="feed-note is-drift" role="status">
        What’s live was made for app version {{ drift.made }}; {{ drift.installed }} is installed here.
      </p>
      <p v-if="failed" class="feed-note is-problem">The library didn’t load: {{ failed.message }}</p>
      <p v-for="widget in skipped" :key="widget.id" class="feed-note is-problem" :data-skipped="widget.id">
        {{ widget.name ?? widget.id }} didn’t load: {{ widget.issues.map((issue) => issue.message).join('; ') }}
      </p>
      <p v-if="opened" class="feed-note">Opened “{{ opened.title }}”</p>
      <p v-if="ready && !failed && !shown.length" class="feed-empty">Nothing saved yet: tap a story’s Save to keep it here.</p>

      <template v-if="ready && !failed">
        <Layout
          v-if="laidOut"
          :kit="kit"
          :layout="home!"
          :items="shown"
          :definitions="definitions"
          :placing="placing"
          :context="context"
          :scheme="scheme"
        >
          <template #item="{ item, variant }">
            <LazyStory
              :story="item as Story"
              :index="samples.indexOf(item as Story)"
              :kit="kit"
              :definitions="definitions"
              :load-for="loadFor"
              :context="context"
              :scheme="scheme"
              :variant="variant"
            />
          </template>
        </Layout>
        <div v-else class="feed-column">
          <LazyStory
            v-for="story in shown"
            :key="story.id"
            :story="story"
            :index="samples.indexOf(story)"
            :kit="kit"
            :definitions="definitions"
            :load-for="loadFor"
            :context="context"
            :scheme="scheme"
          />
        </div>
      </template>
    </main>
  </div>
</template>

<style scoped>
.feed {
  --feed-width: 36rem;
  min-height: 100dvh;
}

.feed.is-wide {
  --feed-width: 72rem;
}

.feed-head {
  position: sticky;
  top: 0;
  z-index: 1;
  border-bottom: 1px solid light-dark(#e4e4e7, #27272a);
  background: light-dark(rgb(255 255 255 / 0.9), rgb(24 24 27 / 0.9));
  backdrop-filter: blur(8px);
}

.feed-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: var(--feed-width);
  margin: 0 auto;
  padding: 10px 16px;
}

.feed-title {
  margin: 0 auto 0 0;
  font-size: 1.15rem;
}

.feed-tabs {
  display: flex;
  padding: 2px;
  border-radius: 999px;
  background: light-dark(#f4f4f5, #27272a);
}

.feed-tab,
.feed-subscribe,
.feed-scheme {
  min-height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: 999px;
  font: inherit;
  font-size: 0.85rem;
  color: inherit;
  cursor: pointer;
}

.feed-tab {
  background: none;
}

.feed-tab[aria-selected='true'] {
  background: light-dark(#ffffff, #3f3f46);
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.1);
}

.feed-count {
  margin-left: 6px;
  font-variant-numeric: tabular-nums;
  opacity: 0.7;
}

.feed-subscribe {
  background: light-dark(#18181b, #fafafa);
  color: light-dark(#fafafa, #18181b);
}

.feed-subscribe[aria-pressed='true'] {
  background: light-dark(#e4e4e7, #3f3f46);
  color: inherit;
}

.feed-scheme {
  background: light-dark(#f4f4f5, #27272a);
}

.feed-main {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: var(--feed-width);
  margin: 0 auto;
  padding: 16px;
}

.feed-column {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.feed-note {
  margin: 0;
  color: light-dark(#52525b, #a1a1aa);
}

.feed-note.is-problem {
  color: light-dark(#b91c1c, #f87171);
}

.feed-note.is-drift {
  padding: 10px 12px;
  border-radius: 10px;
  background: light-dark(#fef3c7, #422006);
  color: light-dark(#92400e, #fcd34d);
}

.feed-empty {
  margin: 48px 0;
  text-align: center;
  color: light-dark(#71717a, #a1a1aa);
}

@media (max-width: 480px) {
  .feed-bar {
    flex-wrap: wrap;
  }

  .feed-title {
    flex-basis: 100%;
  }
}
</style>
