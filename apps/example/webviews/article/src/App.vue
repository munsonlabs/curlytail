<script setup lang="ts">
import { WebviewLayout, WebviewPart, useWebview } from '@curlytail/studio/channels'
import type { Bridge } from 'example-bridge'
import { exampleKit } from 'example-kit'
import { articleWebview } from 'example-kit/article'
import { computed, watchEffect } from 'vue'
import { relatedTo } from './story'

const props = defineProps<{ bridge: Bridge; install?: string }>()

// The story the address names, of those the bridge has, read on through the feed until it's found; the first when
// the address names none. A page that brings no stories stops the search until the reader tries again.
const asked = new URLSearchParams(location.search).get('story')
const story = computed(() => (asked ? props.bridge.stories.find((each) => each.id === asked) : props.bridge.stories[0]))
const looking = computed(() => !story.value && props.bridge.more && !props.bridge.stalled)
watchEffect(() => {
  if (looking.value && !props.bridge.loadingMore) props.bridge.loadMore()
})
const related = computed(() => (story.value ? relatedTo(story.value, props.bridge.stories) : []))

const { ready, failed, noLibrary } = useWebview(exampleKit, {
  webview: articleWebview,
  context: props.bridge,
  install: props.install,
  library: props.bridge.publication,
})
</script>

<template>
  <p v-if="noLibrary" class="article-page-note">Which library’s article page? Open this page with ?library= and its id.</p>
  <p v-else-if="failed" class="article-page-note">The article page didn’t load: is its library live?</p>
  <p v-else-if="bridge.stalled" class="article-page-note">
    The feed’s next page didn’t load.
    <button type="button" class="article-page-again" @click="bridge.loadMore()">Try again</button>
  </p>
  <p v-else-if="!story && !looking" class="article-page-note">No story to show: the app gave none.</p>
  <p v-else-if="!ready || !story" class="article-page-note" aria-busy="true">Loading…</p>
  <main v-else class="article-page" :data-story="story.id">
    <WebviewPart name="header" :data="story" />
    <WebviewPart name="body" :data="story" />
    <section class="article-page-related" aria-label="Related stories">
      <WebviewPart name="aboveRelated" :data="story" />
      <WebviewLayout name="related" :items="related" />
    </section>
  </main>
</template>

<style scoped>
.article-page {
  max-width: 48rem;
  margin: 0 auto;
  padding-bottom: 2rem;
}

.article-page-related {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1.5rem 1rem 0;
}

.article-page-note {
  display: grid;
  place-items: center;
  height: 100dvh;
  margin: 0;
  opacity: 0.7;
}

.article-page-again {
  font: inherit;
  text-decoration: underline;
  background: none;
  border: 0;
  cursor: pointer;
}
</style>
