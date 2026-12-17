<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Iframe',
  label: 'Iframe',
  icon: 'i-lucide-app-window',
  group: 'Embeds',
  container: false,
  clickable: false,
  props: {
    src: { type: 'string', default: '', accepts: ['string'] },
    height: { type: 'string', default: '320', accepts: ['string', 'number'] },
    title: { type: 'string', default: 'Embedded page', accepts: ['string'] },
    allowFullscreen: { type: 'boolean', default: false, accepts: ['boolean'] },
  },
  tokens: [{ name: 'iframe-radius', default: 'var(--w-radius-md)' }],
} satisfies BlockSpec

// A number, or a number in words, is pixels; anything else ("50vh") is CSS as it is.
export function cssHeight(value: unknown): string | undefined {
  if (value === '' || value == null) return undefined
  return typeof value === 'number' || !Number.isNaN(Number(value)) ? `${String(value)}px` : String(value)
}
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { blockProps, safeAddress, toText } from '../builtin/shared'

defineOptions({ name: 'CurlytailIframe' })
const props = defineProps({
  ...blockProps(spec),
  // The kit's, never the widget's: `createIframeBlock`.
  heightEvent: { type: String, default: 'curlytail:iframe-height' },
})

const frame = ref<HTMLIFrameElement>()
const online = ref(typeof navigator === 'undefined' || navigator.onLine !== false)
const loaded = ref(false)
const asked = ref<unknown>()
const height = computed(() => cssHeight(asked.value ?? props.height))
const src = computed(() => safeAddress(props.src, ['http', 'https']))

// A new address is a new page, with a height of its own.
watch(src, () => {
  asked.value = undefined
  loaded.value = false
})

// Only from its own page, and only on the message its kit names.
function onMessage(event: MessageEvent): void {
  if (event.source !== frame.value?.contentWindow || event.data?.event !== props.heightEvent) return
  asked.value = event.data.height
}
const goOnline = () => (online.value = true)
const goOffline = () => (online.value = false)

onMounted(() => {
  window.addEventListener('message', onMessage)
  window.addEventListener('online', goOnline)
  window.addEventListener('offline', goOffline)
})
onBeforeUnmount(() => {
  window.removeEventListener('message', onMessage)
  window.removeEventListener('online', goOnline)
  window.removeEventListener('offline', goOffline)
})
</script>

<!-- Offline, never drawn: it would only show the browser's error. -->
<template>
  <iframe
    v-if="online && src"
    ref="frame"
    class="w-iframe"
    :src="src"
    :title="toText(props.title)"
    :style="{ height, opacity: loaded ? 1 : 0 }"
    :allowfullscreen="props.allowFullscreen || undefined"
    :allow="props.allowFullscreen ? 'fullscreen' : undefined"
    loading="lazy"
    @load="loaded = true"
    @error="loaded = true"
  />
</template>

<style>
.w-iframe {
  display: block;
  width: 100%;
  border: 0;
  border-radius: var(--w-iframe-radius);
  transition: opacity 0.2s;
}
</style>
