<script setup lang="ts">
import { WebviewPart, useWebview } from '@curlytail/releases/channels'
import type { HeraldBridge } from 'harbour-bridge'
import { harbourKit } from 'harbour-kit'
import { storyPageParts } from 'harbour-kit/story-page'
import { computed } from 'vue'

const props = defineProps<{ bridge: HeraldBridge; install?: string }>()

// The story the address names, of those the bridge has; the first when it names none.
const asked = new URLSearchParams(location.search).get('story')
const story = computed(() => props.bridge.stories.find((each) => each.id === asked) ?? props.bridge.stories[0])

const { ready, failed, noLibrary } = useWebview(harbourKit, {
  webview: 'story-page',
  parts: storyPageParts,
  context: props.bridge,
  install: props.install,
  library: props.bridge.publication,
})
</script>

<template>
  <p v-if="noLibrary" class="story-page-note">Which library’s story page? Open this page with ?library= and its id.</p>
  <p v-else-if="failed" class="story-page-note">The story page didn’t load: is its library live?</p>
  <p v-else-if="!story" class="story-page-note">No story to show: the app gave none.</p>
  <p v-else-if="!ready" class="story-page-note" aria-busy="true">Loading…</p>
  <main v-else class="story-page" :data-story="story.id">
    <WebviewPart name="header" :data="story" />
    <WebviewPart name="body" :data="story" />
  </main>
</template>

<style scoped>
.story-page {
  max-width: 44rem;
  margin: 0 auto;
}

.story-page-note {
  display: grid;
  place-items: center;
  height: 100dvh;
  margin: 0;
  opacity: 0.7;
}
</style>
