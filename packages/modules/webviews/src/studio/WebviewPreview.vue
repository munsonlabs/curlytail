<script setup lang="ts">
import { computed, ref } from 'vue'
import type { DraftsMessage, PageChannel } from '@curlytail/sdk/api'
import { BaseButton, BaseTooltip, EditorSegmented, StageFrame, useStored } from '@curlytail/pegboard'
import { DEVICES, DEVICE_PLATFORMS, type DeviceId, type DevicePlatform } from '@curlytail/pegboard/devices'
import { PAGE_CHANNELS } from './pageChannels'
import WebviewPage from './WebviewPage.vue'

// The webview's page in its overview: on Drafts as it's edited, or a channel it's live on, on a phone or a tablet.
const props = defineProps<{
  at: (channel: PageChannel) => string | undefined
  library: string
  channels: Partial<Record<PageChannel, boolean>>
  drafts?: DraftsMessage
}>()

const devices = DEVICES.map((each) => ({ value: each.id, label: `On a ${each.label}`, icon: each.icon }))
// Remembered in this browser: how someone likes to look at a page, not anything it keeps.
const device = useStored<DeviceId>('curlytail-page-device', 'phone')
const platform = useStored<DevicePlatform>('curlytail-page-platform', 'ios')
const channelItems = computed(() => PAGE_CHANNELS.filter((each) => props.channels[each.value]))
const channel = ref<PageChannel>(channelItems.value[0]?.value ?? 'live')
const src = computed(() => props.at(channel.value))
</script>

<template>
  <StageFrame label="The page" icon="i-lucide-app-window">
    <template #tools>
      <EditorSegmented v-if="channelItems.length > 1" v-model="channel" :items="channelItems" label="Which release" size="sm" />
      <EditorSegmented v-model="device" :items="devices" label="Device" size="sm" icons-only />
      <EditorSegmented v-model="platform" :items="DEVICE_PLATFORMS" label="Platform" size="sm" />
      <BaseTooltip v-if="channel !== 'drafts'" text="Open it on its own">
        <BaseButton
          icon="i-lucide-external-link"
          size="xs"
          color="neutral"
          variant="ghost"
          :to="src"
          target="_blank"
          aria-label="Open the page on its own"
        />
      </BaseTooltip>
    </template>
    <div class="webview-preview-room">
      <WebviewPage :at="at" :library="library" :channel="channel" :drafts="drafts" :device="device" :platform="platform" />
    </div>
  </StageFrame>
</template>

<style scoped>
/* As tall as a device fits upright in most windows: it scales itself into this. */
.webview-preview-room {
  display: flex;
  width: 100%;
  height: 70vh;
  min-height: 24rem;
}
</style>
