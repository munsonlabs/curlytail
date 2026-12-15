<script setup lang="ts">
import { Widget, createLibraryLoader } from '@curlytail/core'
import type { SchemePreference } from '@curlytail/core'
import { samples, storiesKit } from 'stories-kit'
import { onMounted, ref, watchEffect } from 'vue'
import { createReader } from './reader'

// What publish.ts wrote to public/published/: its index now, each widget only when a story needs it.
const { kit, definitions, error, skipped, loadFor } = createLibraryLoader(storiesKit, `${import.meta.env.BASE_URL}published/index.json`)
// Why the index didn't load is in `error`, and why a widget didn't (one from a newer Curlytail, say) in `skipped`; a story whose widget didn't load draws nothing.
onMounted(() => samples.forEach((story) => void loadFor(story).catch(() => undefined)))

const { context, opened } = createReader(samples)
const scheme = ref<SchemePreference>('auto')
watchEffect(() => (document.documentElement.style.colorScheme = scheme.value === 'auto' ? '' : scheme.value))
</script>

<template>
  <main class="feed">
    <header class="feed-head">
      <h1 class="feed-title">Stories</h1>
      <button type="button" class="feed-subscribe" :aria-pressed="context.subscriber" @click="context.subscriber = !context.subscriber">
        {{ context.subscriber ? 'Subscribed' : 'Subscribe' }}
      </button>
      <select v-model="scheme" class="feed-scheme" aria-label="Scheme">
        <option value="auto">Device</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </header>
    <p v-if="error" class="feed-problem">The library didn’t load: {{ error.message }}</p>
    <p v-for="widget in skipped" :key="widget.id" class="feed-problem" :data-skipped="widget.id">
      {{ widget.name ?? widget.id }} didn’t load: {{ widget.issues.map((issue) => issue.message).join('; ') }}
    </p>
    <p v-if="opened" class="feed-opened">Opened “{{ opened.title }}”</p>
    <article v-for="(story, index) in samples" :key="story.id" class="feed-story" :data-story="story.id">
      <Widget :kit="kit" :definitions="definitions" :data="story" :index="index" :context="context" :scheme="scheme" />
    </article>
  </main>
</template>

<style scoped>
.feed {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 560px;
  margin: 0 auto;
  padding: 24px 16px;
}

.feed-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.feed-title {
  margin: 0 auto 0 0;
}

.feed-problem {
  color: light-dark(#b91c1c, #f87171);
}

.feed-opened {
  margin: 0;
  color: light-dark(#52525b, #a1a1aa);
}

.feed-story:empty {
  display: none;
}
</style>
