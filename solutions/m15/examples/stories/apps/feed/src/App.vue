<script setup>
import { onMounted, reactive, ref } from 'vue'
import { createLibraryLoader, Widget } from '@curlytail/core'
import { samples, storiesKit } from 'stories-kit'
import { publishedBase } from './publishedBase.js'

// The library, from the studio or from publish.js: its index now, each widget when a story needs it.
const library = createLibraryLoader(storiesKit, `${publishedBase()}index.json`)
onMounted(() => samples.forEach((story) => library.loadFor(story)))

// What the kit's sources read from the app: the stories saved, and what opening one does.
const saved = reactive(new Set())
const opened = ref()
const context = {
  saved,
  viewArticle: (id) => (opened.value = samples.find((story) => story.id === id)),
  toggleSave: (id) => (saved.has(id) ? saved.delete(id) : saved.add(id)),
}

const scheme = ref('auto')
</script>

<template>
  <main class="feed">
    <header class="feed-head">
      <h1>Stories</h1>
      <select v-model="scheme" aria-label="Scheme">
        <option value="auto">Device</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </header>
    <p v-if="library.error.value" class="feed-problem">The library didn't load: {{ library.error.value.message }}</p>
    <p v-if="opened" class="feed-opened">Opened “{{ opened.title }}”</p>
    <article v-for="(story, index) in samples" :key="story.id" class="feed-story">
      <Widget
        :kit="library.kit.value"
        :definitions="library.definitions.value"
        :data="story"
        :index="index"
        :context="context"
        :scheme="scheme"
      />
    </article>
  </main>
</template>

<style>
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #fafafa;
}
</style>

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
  justify-content: space-between;
}
.feed-head h1 {
  margin: 0;
}
.feed-problem {
  color: #b91c1c;
}
.feed-opened {
  margin: 0;
  color: #52525b;
}
.feed-story:empty {
  display: none;
}
</style>
