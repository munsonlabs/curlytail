<script setup lang="ts">
import { WebviewLayout, WebviewPart, useWebview } from '@curlytail/releases/channels'
import { storiesKit } from 'stories-kit'
import type { StoriesContext } from 'stories-kit'
import { storyPageParts, withStoryPage } from 'stories-kit/story-page'
import { pageContext, relatedTo, storyFrom } from './story'

const props = defineProps<{ install?: string; library?: string; app?: Pick<StoriesContext, 'share' | 'close'> }>()

const story = storyFrom()
const related = relatedTo(story)
const { ready, failed, noLibrary } = useWebview(withStoryPage(storiesKit), {
  webview: 'story-page',
  parts: storyPageParts,
  context: pageContext(props.app),
  install: props.install,
  library: props.library,
})
</script>

<template>
  <p v-if="noLibrary" class="story-page-note">Which library’s story page? Open this page with ?library= and its id.</p>
  <p v-else-if="failed" class="story-page-note">The story page didn’t load: is its library live?</p>
  <p v-else-if="!ready" class="story-page-note" aria-busy="true">Loading…</p>
  <main v-else class="story-page" :data-story="story.id">
    <WebviewPart name="header" :data="story" />
    <WebviewPart name="body" :data="story" />
    <section class="story-page-related" aria-label="Related stories">
      <WebviewPart name="aboveRelated" :data="story" />
      <WebviewLayout name="related" :items="related" />
    </section>
  </main>
</template>

<style scoped>
.story-page {
  max-width: 48rem;
  margin: 0 auto;
  padding-bottom: 2rem;
}

.story-page-related {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1.5rem 1rem 0;
}

.story-page-note {
  display: grid;
  place-items: center;
  height: 100dvh;
  margin: 0;
  opacity: 0.7;
}
</style>
