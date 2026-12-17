<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Video',
  label: 'Video',
  icon: 'i-lucide-video',
  group: 'Media',
  container: false,
  clickable: false,
  props: {
    src: { type: 'string', default: '', accepts: ['string'] },
    poster: { type: 'string', default: '', accepts: ['string'] },
    label: { type: 'string', default: '', accepts: ['string'] },
    ratio: { type: 'enum', options: ['16:9', '4:3', '1:1', '9:16'], default: '16:9' },
    playInView: { type: 'boolean', default: false },
    muted: { type: 'boolean', default: false },
    loop: { type: 'boolean', default: false },
  },
  tokens: [
    { name: 'video-radius', default: 'var(--w-image-radius)' },
    { name: 'video-bg', default: '#000', description: 'Behind a video’s poster till its player’s in' },
  ],
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { blockProps, isBlank, safeAddress, toText } from '../builtin/shared'
import { usePlayer } from './player'

defineOptions({ name: 'CurlytailVideo' })
const props = defineProps(blockProps(spec))
const VideoCard = usePlayer()

const src = computed(() => safeAddress(props.src, ['http', 'https']))
const poster = computed(() => safeAddress(props.poster, ['http', 'https']))
const ratio = computed(() => toText(props.ratio) || '16:9')
// At its ratio till the player's in, so nothing moves when it comes.
const standIn = computed(() => ({
  aspectRatio: ratio.value.replace(':', ' / '),
  ...(poster.value && { backgroundImage: `url(${JSON.stringify(poster.value)})` }),
}))
</script>

<template>
  <div v-if="!isBlank(src)" class="w-video">
    <component
      :is="VideoCard"
      v-if="VideoCard"
      :key="src"
      :src="src"
      :poster="poster"
      :label="toText(props.label) || undefined"
      :aspect-ratio="ratio"
      :play-in-view="!!props.playInView"
      :muted="!!(props.playInView || props.muted)"
      :loop="!!props.loop"
    />
    <div v-else class="w-video-poster" :style="standIn" />
  </div>
</template>

<style>
.w-video {
  overflow: hidden;
  border-radius: var(--w-video-radius);
}

/* Only the stand-in: the player draws its own, round corners and all. */
.w-video-poster {
  background: var(--w-video-bg) center / cover no-repeat;
}
</style>
