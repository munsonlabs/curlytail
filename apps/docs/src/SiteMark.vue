<script setup lang="ts">
import logo from '../../../buildtools/brand/marks/curlytail.svg?raw'

const paths = [...logo.matchAll(/<path\b[^>]*\sd="([^"]+)"/g)].map(([, d]) => d)
</script>

<template>
  <svg class="site-mark" viewBox="41.4 35.8 11.4 13.2" aria-hidden="true">
    <path v-for="d in paths" :key="d" :d="d" />
  </svg>
</template>

<style scoped>
/* The logo's own greens (buildtools/brand/marks/curlytail.svg), lighter in the dark. */
.site-mark {
  fill: #2e9460;
}

:global(.dark) .site-mark {
  fill: #4cb07c;
}
</style>
