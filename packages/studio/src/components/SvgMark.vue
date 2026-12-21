<script setup lang="ts">
import { ref } from 'vue'
import { cleanSvg } from '@curlytail/core/icon'
import { svgAspect } from './svgAspect'

const props = defineProps<{ svg: string }>()
const cleaned = ref('')
void cleanSvg(props.svg).then((markup) => (cleaned.value = markup ?? ''))
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- an SVG cleaned by DOMPurify (cleanSvg). -->
  <span class="app-svg-mark" aria-hidden="true" :style="{ aspectRatio: svgAspect(svg) }" v-html="cleaned" />
</template>

<style scoped>
/* Its room kept, in the SVG's own proportions, while DOMPurify comes in to clean it. */
.app-svg-mark {
  display: block;
}
.app-svg-mark :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
