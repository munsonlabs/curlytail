# @curlytail/pegboard/devices

A page shown on a phone or a tablet, upright or on its side, on iOS or Android, and a grip to resize the room it's in.
It's plain UI, and knows nothing of what's on the screen.

| Export                                                        | What it is                                                           |
| ------------------------------------------------------------- | -------------------------------------------------------------------- |
| `DEVICES`                                                     | A phone and a tablet, each upright and on its side                   |
| `deviceOf(id)`, `deviceFor(width, available)`                 | A device by its id, and the one a room `width` wide shows            |
| `onPlatform(device, platform)`                                | The device on `ios` or `android`                                     |
| `roomFor(device, available)`, `outerSize(device)`             | How wide a room for it, within what's available, and its whole size  |
| `safeAreaOf(device)`                                          | What its status bar, island or camera and home bar take at each edge |
| `useFitScale(stage, size, margin)`                            | How much to scale something `size` big to fit the element `stage`    |
| `<DeviceFrame device platform tilted label zoom spin @scale>` | The device, drawn at its own size, with what's on its screen         |
| `<WidthHandle v-model:width side label value-text>`           | A grip on an edge that sets a width                                  |
| `<IosAppChrome wide landscape>`                               | A native app's chrome on iOS, as shapes round the page               |
| `<MaterialAppChrome navigation>`                              | A native app's chrome on Android, by Material 3's measures           |
| `FRAME_ALLOW`                                                 | An `<iframe allow>` that lets a framed page reach `localhost`        |

- **`DEVICES`** gives each its screen's size, its body, and `room`, how wide the room showing it should be.
- **`deviceFor`** shows each device from halfway between the one before's room and its own.
- **`onPlatform`.** On Android, a phone is a Pixel-sized one (412 × 915), and a tablet stays the same size.
- **`outerSize`** is the screen and the body together.
- **`useFitScale`** never scales bigger than life.

**`DeviceFrame`.** Its default slot is what's on the screen, under the status bar and over the home indicator. With
`cover`, it's drawn edge to edge, behind the status bar and the island or camera, keeping clear of `safeAreaOf(device)`.

- `zoom` is `fit` (as big as its room allows) or a scale. Bigger than its room, it scrolls round. `scale` says the
  scale it's at.
- `tilted` turns it in 3D for as long as it's set. Changing `spin` (a number counted up) spins it in again.
- `platform` is `ios` or `android`. On iOS, it draws an iPhone's Dynamic Island and status bar. On Android, it draws
  the phone's camera hole, its status bar, side buttons and gesture bar.

**`WidthHandle`.** Dragged, it sets `width` to the width it'd be, and emits `release` when let go. The arrow keys emit
`step` (+1 wider, -1 narrower). Its parent positions it and says what the width becomes.

**`IosAppChrome`** goes inside a `DeviceFrame`, round the page in its default slot. It draws a top bar, a row of
sections and a floating tab bar. `wide` (a tablet, or a phone on its side) keeps the tab bar narrow in the middle, and
`landscape` sits it lower.

**`MaterialAppChrome`** draws a top app bar, scrollable tabs, and the destinations as `navigation` says: `bar` (a
phone), `bar-start` (a phone on its side) or `rail` (a tablet).

**`FRAME_ALLOW`** is for a framed page on this machine's own addresses (`localhost`) when a public site frames it,
which Chrome's Local Network Access otherwise stops.

```vue
<script setup lang="ts">
import { DeviceFrame } from '@curlytail/pegboard/devices'
</script>

<template>
  <DeviceFrame device="phone" tilted label="The page on a phone">
    <iframe src="https://example.com" style="flex: 1; border: 0" />
  </DeviceFrame>
</template>
```
