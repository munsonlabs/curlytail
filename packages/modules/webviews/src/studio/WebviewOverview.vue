<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import type { Definition, TokenValues } from '@curlytail/core'
import type { PageChannel } from '@curlytail/sdk/api'
import { type ReleasesContract, useHost } from '@curlytail/editor/host'
import { type PageLook, pageDrafts, pageOf, type WebviewsService } from './webviews'
import WebviewPreview from './WebviewPreview.vue'

// On a webview's overview: its page, whole, where its app installs one, on the drafts the overview draws.
defineOptions({ inheritAttrs: false })
const props = defineProps<{ library: string; drafts?: readonly Definition[]; vars?: TokenValues }>()
const host = useHost()
const webviews = host.service<WebviewsService>('webviews')!
const webview = webviews.webviewOf(props.library)
const releases = host.service<ReleasesContract>('releases')
const channels = computed(() => (webview ? (releases?.channelsOf(webview.owner) ?? {}) : {}))
const at = (channel: PageChannel) => (webview ? pageOf(webview, channel) : undefined)
const look = shallowRef<PageLook>()
if (webview?.page) void webviews.pageLookOf(props.library).then((read) => (look.value = read))
const drafts = computed(() => look.value && pageDrafts(props.library, props.drafts ?? [], props.vars ?? {}, look.value))
</script>

<template>
  <WebviewPreview v-if="webview?.page" :at="at" :library="library" :channels="{ drafts: true, live: true, ...channels }" :drafts="drafts" />
</template>
