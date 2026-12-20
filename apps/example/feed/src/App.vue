<script setup lang="ts">
import type { Bridge } from 'example-bridge'
import { libraryAsked, useFeedLibrary } from './library'
import Timeline from './Timeline.vue'

const props = defineProps<{ bridge: Bridge }>()

const library = useFeedLibrary(props.bridge)
const { library: name } = libraryAsked(props.bridge)
</script>

<template>
  <header class="feed-head">
    <h1 class="feed-title">{{ name }}</h1>
  </header>
  <main class="feed-main">
    <Timeline :bridge="bridge" :library="library" />
  </main>
</template>

<style scoped>
.feed-head {
  position: sticky;
  top: 0;
  z-index: 1;
  border-bottom: 1px solid light-dark(#e4e6eb, #26354b);
  background: light-dark(rgb(255 255 255 / 0.9), rgb(13 21 32 / 0.9));
  backdrop-filter: blur(8px);
}

.feed-title {
  max-width: 72rem;
  margin: 0 auto;
  padding: 12px 16px;
  font-size: 1.1rem;
}

.feed-main {
  padding: 16px;
}
</style>
