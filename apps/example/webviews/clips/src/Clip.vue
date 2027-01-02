<script setup lang="ts">
import { WebviewPart } from '@curlytail/studio/channels'
import type { Story } from 'example-bridge'
import { ref, watch } from 'vue'

const props = defineProps<{ clip: Story; playing: boolean; muted: boolean }>()

const video = ref<HTMLVideoElement>()
const paused = ref(false)

// A video that won't play (no address, or none the browser can) keeps its picture: nothing to tell the reader.
function play() {
  void video.value?.play?.()?.catch(() => {})
}

watch(
  () => props.playing,
  (playing) => {
    paused.value = false
    if (playing) play()
    else video.value?.pause?.()
  },
)

function togglePause() {
  paused.value = !paused.value
  if (paused.value) video.value?.pause?.()
  else play()
}
</script>

<template>
  <section class="clip" :data-clip="clip.id" :aria-label="clip.headline">
    <video
      ref="video"
      class="clip-video"
      :src="clip.video"
      :poster="clip.image"
      :muted="muted"
      :autoplay="playing"
      loop
      playsinline
      preload="metadata"
      @click="togglePause"
    />
    <div class="clip-shade" aria-hidden="true" />
    <svg v-if="paused" class="clip-paused" viewBox="0 0 24 24" aria-label="Paused" role="img">
      <path d="M8 5v14l11-7z" />
    </svg>
    <div class="clip-extra"><WebviewPart name="extra" :data="clip" /></div>
    <div class="clip-rail"><WebviewPart name="rail" :data="clip" /></div>
    <div class="clip-foot">
      <WebviewPart name="aboveInfo" :data="clip" />
      <WebviewPart name="info" :data="clip" />
    </div>
  </section>
</template>

<style scoped>
.clip {
  position: relative;
  height: 100dvh;
  overflow: hidden;
  background: #000;
  scroll-snap-align: start;
  scroll-snap-stop: always;
}

.clip-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Darker at the top and foot, so the white over the clip reads on any picture. */
.clip-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, rgb(0 0 0 / 0.45), transparent 18%), linear-gradient(to top, rgb(0 0 0 / 0.65), transparent 40%);
  pointer-events: none;
}

.clip-paused {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 72px;
  height: 72px;
  fill: rgb(255 255 255 / 0.85);
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.clip-extra,
.clip-rail,
.clip-foot {
  position: absolute;
  text-shadow: 0 1px 2px rgb(0 0 0 / 0.5);
}

.clip-extra {
  top: calc(var(--curlytail-safe-area-top, env(safe-area-inset-top, 0px)) + 0.5rem);
  right: calc(var(--curlytail-safe-area-right, env(safe-area-inset-right, 0px)) + 0.5rem);
}

.clip-rail {
  right: calc(var(--curlytail-safe-area-right, env(safe-area-inset-right, 0px)) + 0.25rem);
  bottom: calc(var(--curlytail-safe-area-bottom, env(safe-area-inset-bottom, 0px)) + 6rem);
}

.clip-foot {
  bottom: calc(var(--curlytail-safe-area-bottom, env(safe-area-inset-bottom, 0px)) + 0.5rem);
  left: calc(var(--curlytail-safe-area-left, env(safe-area-inset-left, 0px)) + 0.25rem);
  right: 5rem;
  display: flex;
  flex-direction: column;
}

/* A part's ground is dark for the editor's canvas, where no clip plays behind it: here the clip shows through. */
.clip :deep(.w-root) {
  --w-bg: transparent !important;
}
</style>
