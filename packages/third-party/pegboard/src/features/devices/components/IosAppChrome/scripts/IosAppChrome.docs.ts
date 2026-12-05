import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "The native app's chrome on iOS, as shapes round the page (its default slot): a top bar, a row of sections and a floating glass tab bar, across a phone or narrower in the middle of a wider screen. Shapes, not an app's own: whatever shows a page on a device doesn't know the app's chrome.",
  props: {
    wide: "For a screen wider than a phone's: the tab bar is narrower, in the middle.",
    landscape: 'For a device on its side: the tab bar sits lower.',
    ui: 'Classes for its parts: `topBar`, `sections`, `tabBar`.',
  },
  usage: `<script setup lang="ts">
import { DeviceFrame, IosAppChrome } from '@munsonlabs/pegboard/devices'
</script>

<template>
  <DeviceFrame device="phone" platform="ios" label="The app on an iPhone">
    <IosAppChrome>
      <p>What the app draws goes here.</p>
    </IosAppChrome>
  </DeviceFrame>
</template>`,
}
