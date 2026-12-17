<script setup lang="ts">
import { computed } from 'vue'
import type { Channel } from '@curlytail/sdk/api'
import { useHost } from '@curlytail/editor/host'
import { pageOf, type WebviewsService } from './webviews'
import WebviewPreview from './WebviewPreview.vue'

// On a webview's overview: its page, whole, where its app installs one.
const props = defineProps<{ library: string }>()
const host = useHost()
const webview = host.service<WebviewsService>('webviews')!.webviewOf(props.library)
const releases = host.service('releases') as { channelsOf(library: string): Partial<Record<Channel, boolean>> } | undefined
const channels = computed(() => (webview ? (releases?.channelsOf(webview.owner) ?? {}) : {}))
const at = (channel: Channel) => (webview ? pageOf(webview, channel) : undefined)
</script>

<template>
  <WebviewPreview v-if="webview?.page" :at="at" :library="library" :channels="{ live: true, ...channels }" />
</template>
