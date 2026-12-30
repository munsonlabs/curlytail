import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A page on a device in a panel slid in from the right: its title, the device on a bar at its foot (which, iOS or Android, turned in 3D and spun, zoomed, reloaded, opened in a tab), folded into one menu when it's narrow, and a grip on its left edge to widen it, which picks the device that fits. The choice is remembered in this browser (`useDeviceChoice`). What's on the device is the default slot's, given the device to draw it on.",
  props: {
    title: 'What it shows, on its title pill and as the panel’s name.',
    icon: 'The title’s icon.',
    lead: 'What it shows it as, before the device: `What readers get` reads `What readers get, on a phone.`',
    storageKey: 'Where its choice of device is remembered in this browser, as `useDeviceChoice` keeps it.',
    src: 'The page, for Open; left out, there’s no Open.',
    modal: '`false` leaves what’s behind it to be worked on: no overlay, and open till it’s closed.',
  },
  models: { open: 'Whether it’s open.' },
  slots: {
    default: 'What’s on the device, given `{ device, platform, tilted, zoom, spin, reload, onScale }` to draw it with `DeviceFrame`.',
    head: 'More beside the title, as pills.',
    release: 'More on the bar, between the turn and the zoom: which release, say.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { DeviceFrame, DevicePanel } from '@curlytail/pegboard/devices'

const open = ref(true)
</script>

<template>
  <DevicePanel v-model:open="open" title="The front page" lead="What readers get" storage-key="example-device">
    <template #default="{ device, platform, tilted, zoom, spin, onScale }">
      <DeviceFrame :device="device" :platform="platform" :tilted="tilted" :zoom="zoom" :spin="spin" @scale="onScale">
        <iframe src="https://example.com" title="The front page" />
      </DeviceFrame>
    </template>
  </DevicePanel>
</template>`,
}
