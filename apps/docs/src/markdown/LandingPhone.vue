<script setup lang="ts">
import { onMounted, onUnmounted, ref, useTemplateRef } from 'vue'
import { BaseSkeleton, usePageScheme } from '@curlytail/pegboard'
import { DeviceFrame, IosAppChrome } from '@curlytail/pegboard/devices'
import { EXAMPLE_APP, EXAMPLE_LIBRARY } from '../exampleApp'

// Fixed, not fitted: a fitted phone is measured once the script runs, so the page built as HTML would draw it smaller.
const ZOOM = 0.5

const scheme = usePageScheme()
const live = ref(false)
const loaded = ref(false)
const spins = ref(0)
const phone = useTemplateRef<HTMLElement>('phone')

// The app draws what its library has live; until that answers, the app would show an error, so the placeholder stays.
async function libraryIsLive(): Promise<boolean> {
  try {
    const install = (await (await fetch(`${EXAMPLE_APP}curlytail/app.json`)).json()) as { studio?: string }
    return !!install.studio && (await fetch(`${install.studio}/published/${EXAMPLE_LIBRARY}/index.json`)).ok
  } catch {
    return false
  }
}

// The phone spins in as it's first drawn. Drawn out of sight (the page opened further down), it spins in again once
// it's scrolled to.
let observer: IntersectionObserver | undefined
function spinWhenSeen(element: HTMLElement) {
  let first = true
  observer = new IntersectionObserver(([entry]) => {
    const wasOutOfSight = !first
    first = false
    if (!entry?.isIntersecting) return
    if (wasOutOfSight) spins.value++
    observer?.disconnect()
  })
  observer.observe(element)
}

onMounted(async () => {
  if (phone.value) spinWhenSeen(phone.value)
  live.value = await libraryIsLive()
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <div ref="phone" class="landing-phone">
    <DeviceFrame device="phone" :zoom="ZOOM" tilted :spin="spins" label="The example app on a phone">
      <IosAppChrome>
        <div class="landing-phone-screen">
          <iframe
            v-if="live"
            :src="EXAMPLE_APP"
            loading="lazy"
            title="The example app, its stories drawn from a published library"
            :style="{ colorScheme: scheme }"
            class="landing-phone-app"
            @load="loaded = true"
          />
          <div v-if="!loaded" class="landing-phone-waiting">
            <BaseSkeleton class="landing-phone-search" />
            <div v-for="story in 3" :key="story" class="landing-phone-story">
              <div class="landing-phone-story-words">
                <BaseSkeleton class="landing-phone-line" />
                <BaseSkeleton class="landing-phone-line" />
                <BaseSkeleton class="landing-phone-line landing-phone-line-short" />
              </div>
              <BaseSkeleton class="landing-phone-picture" />
            </div>
          </div>
        </div>
      </IosAppChrome>
    </DeviceFrame>
  </div>
</template>

<style scoped>
/* The device's own room at ZOOM, so it's kept from the first paint. */
.landing-phone {
  height: 495px;
}

/* The frame clips to its room, which here hugs the phone: its shadow falls on the page instead of stopping short. */
.landing-phone :deep(.device-frame) {
  overflow: visible;
}

.landing-phone-screen {
  position: relative;
  flex: 1;
  min-height: 0;
}

.landing-phone-app,
.landing-phone-waiting {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}

/* The shape of the app's timeline, quiet, until the app has loaded, and for good when it can't. */
.landing-phone-waiting {
  display: grid;
  align-content: start;
  gap: 16px;
  padding: 16px;
  overflow: hidden;
  background: var(--editor-surface);
}

.landing-phone-search {
  height: 48px;
}

.landing-phone-story {
  display: flex;
  gap: 16px;
  padding: 16px;
  border: 1px solid var(--editor-border);
  border-radius: var(--editor-radius-surface);
}

.landing-phone-story-words {
  display: grid;
  flex: 1;
  align-content: start;
  gap: 10px;
}

.landing-phone-line {
  height: 16px;
}

.landing-phone-line-short {
  width: 60%;
}

.landing-phone-picture {
  flex: none;
  width: 110px;
  height: 110px;
  --base-skeleton-radius: var(--editor-radius-surface);
}

/*
 * Beside the words, a size up, and its edge in line with the cards' below: the frame keeps 32px round the device, and
 * turned, its near side comes 9px out of that.
 */
@media (min-width: 64rem) {
  .landing-phone {
    zoom: 1.05;
    justify-self: end;
    width: max-content;
    margin-inline-end: -23px;
  }
}
</style>
