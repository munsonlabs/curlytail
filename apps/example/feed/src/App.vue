<script setup lang="ts">
import type { Bridge } from 'example-bridge'
import { useFeedLibrary } from './library'
import Timeline from './Timeline.vue'

const props = defineProps<{ bridge: Bridge }>()

const library = useFeedLibrary(props.bridge)
</script>

<template>
  <main class="feed-main">
    <Timeline :bridge="bridge" :library="library" />
  </main>
</template>

<style scoped>
.feed-main {
  padding: 16px;
}
</style>
