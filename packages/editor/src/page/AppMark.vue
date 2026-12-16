<script setup lang="ts">
import type { Component } from 'vue'
import CurlytailMark from './CurlytailMark.vue'

defineProps<{ mark?: Component | null }>()
</script>

<template>
  <component :is="mark" v-if="mark" />
  <span v-else-if="mark === null" class="app-mark-unknown" aria-hidden="true" />
  <CurlytailMark v-else />
</template>

<style scoped>
.app-mark-unknown {
  display: inline-block;
  aspect-ratio: 1;
}
</style>
