import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "The native app's chrome on Android, as shapes round the page (its default slot), by Material 3 Expressive's measures (Compose Material 3's tokens): a small top app bar (64dp: a navigation icon, the title, two action icons), scrollable primary tabs (48dp, the chosen one's 3dp indicator under its label), and the app's destinations as `navigation` says: `bar`, the short navigation bar on a phone (64dp, five equal items, each icon in a 56 × 32 pill, its label under it); `bar-start`, the same on a phone on its side, centred, each label beside its icon in a 40dp pill; or `rail`, the collapsed navigation rail down a tablet's left (96dp, its menu at the top, items 4dp apart). Flat tonal surfaces, not glass.",
  props: {
    navigation: "`bar`, `bar-start` or `rail`: how the app's destinations are laid out.",
    ui: 'Classes for its parts: `rail`, `main` round the page, `topBar`, `tabs`, `bar`.',
  },
  usage: `<script setup lang="ts">
import { DeviceFrame, MaterialAppChrome } from '@munsonlabs/pegboard/devices'
</script>

<template>
  <DeviceFrame device="phone" platform="android" label="The app on Android">
    <MaterialAppChrome navigation="bar">
      <p>What the app draws goes here.</p>
    </MaterialAppChrome>
  </DeviceFrame>
</template>`,
}
