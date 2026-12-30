<script setup lang="ts">
import { useWebview } from '@curlytail/studio/channels'
import type { Bridge } from 'example-bridge'
import { exampleKit } from 'example-kit'
import { clipChoicesOf, clipsIn, clipsParts, withClips } from 'example-kit/clips'
import { computed, nextTick, ref, watch, watchEffect } from 'vue'
import Clip from './Clip.vue'

const props = defineProps<{ bridge: Bridge; install?: string }>()

const clips = computed(() => clipsIn(props.bridge.stories))
const choices = clipChoicesOf(props.bridge)
const list = ref<HTMLElement>()
const current = ref(0)

// One clip fills the screen, so the one in view is how far it's scrolled, in screens.
function onScroll() {
  const view = list.value
  if (view?.clientHeight) current.value = Math.round(view.scrollTop / view.clientHeight)
}

// Nearing the last clip, the feed's next page, for the clips on it.
watchEffect(() => {
  const { more, loadingMore, stalled } = props.bridge
  if (more && !loadingMore && !stalled && current.value >= clips.value.length - 2) props.bridge.loadMore()
})

const { ready, failed, noLibrary } = useWebview(withClips(exampleKit), {
  webview: 'clips',
  parts: clipsParts,
  context: props.bridge,
  install: props.install,
  library: props.bridge.publication,
})

// The clip the address names (`?clip=`) is the one it opens on.
const asked = new URLSearchParams(location.search).get('clip')
watch(ready, async (isReady) => {
  const at = clips.value.findIndex((clip) => clip.id === asked)
  if (!isReady || at < 1) return
  await nextTick()
  list.value?.children[at]?.scrollIntoView?.({ block: 'start' })
  current.value = at
})
</script>

<template>
  <p v-if="noLibrary" class="clips-note">Whose clips? Open this page with ?library= and its id.</p>
  <p v-else-if="failed" class="clips-note">The clips didn’t load: is their library live?</p>
  <p v-else-if="!ready" class="clips-note" aria-busy="true">Loading…</p>
  <p v-else-if="!clips.length" class="clips-note">No clips to show: the app gave none.</p>
  <main v-else ref="list" class="clips" aria-label="Clips" @scroll.passive="onScroll">
    <Clip v-for="(clip, index) in clips" :key="clip.id" :clip="clip" :playing="index === current" :muted="choices.muted" />
  </main>
</template>

<style scoped>
.clips {
  height: 100dvh;
  overflow-y: auto;
  scroll-snap-type: y mandatory;
  scrollbar-width: none;
}

.clips-note {
  display: grid;
  place-items: center;
  height: 100dvh;
  margin: 0;
  color: #fff;
  opacity: 0.7;
}
</style>
