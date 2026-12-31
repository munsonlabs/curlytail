import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A phone or a tablet made of CSS, upright or on its side, drawn at its own size and scaled to the room it has; the default slot is what's on its screen, below the status bar and over the home indicator. Real, but quiet: a metal rim softly lit, a black glass border round the screen, buttons in the rim's tone, a faint sheen and a soft shadow.",
  props: {
    device: 'Which of `DEVICES`, by id: `phone`, `phone-landscape`, `tablet` or `tablet-landscape`.',
    tilted: 'Turns it in perspective, a little smaller so it still fits its room.',
    platform: '`ios` or `android`: an iPhone and an iPad, or an Android phone and tablet.',
    label: 'Names it for a screen reader; the kind of device (`deviceFrameLabel`, `A phone`) when left empty.',
    zoom: '`fit`, or a scale: 1 is its own size.',
    spin: 'Change it to spin the device in again, as it does when it first comes out.',
    cover:
      'Draws what’s on it edge to edge, behind the status bar and the island or camera, as an app shows a page saying `viewport-fit=cover`; `safeAreaOf(device)` is what it should keep clear of.',
    ui: 'Classes for its parts: `body` the device’s front, `screen`, `status` its status bar, `content` round what’s on it.',
  },
  howItWorks: [
    '`DeviceFrame` draws the device at its real size in CSS pixels (a phone is 402 × 874), with a status bar and a home indicator.',
    '`useFitScale` measures the room it has and scales the whole frame down to fit, but never above 100%. A page in it therefore lays out at a real phone’s width.',
    'Tilted, the device’s edge and buttons are a 3D slab behind it, while the screen stays flat. Chrome won’t send the wheel into a frame inside a 3D context, so a page on the screen still scrolls.',
    '`IosAppChrome` and `MaterialAppChrome` are grey shapes standing in for an app’s own bars, so a page is seen in place.',
  ],
  tryIt: 'Change the device and platform, tilt it, or spin it in.',
  usage: `<script setup lang="ts">
import { DeviceFrame } from '@curlytail/pegboard/devices'
</script>

<template>
  <DeviceFrame device="phone" tilted label="The page on a phone">
    <iframe src="https://example.com" title="The page" style="flex: 1; border: 0" />
  </DeviceFrame>
</template>`,
}
