<script setup lang="ts">
import type { Bridge } from 'example-bridge'
import { usePageLibrary } from './library'
import Timeline from './Timeline.vue'

const props = defineProps<{ bridge: Bridge }>()

const library = usePageLibrary(props.bridge)
</script>

<template>
  <main class="app-main">
    <Timeline :bridge="bridge" :library="library" />
  </main>
</template>

<style scoped>
.app-main {
  padding: 16px;
}
</style>
