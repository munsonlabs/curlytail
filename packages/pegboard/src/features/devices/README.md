# @curlytail/pegboard/devices

A page shown on a phone or a tablet, upright or on its side, on iOS or Android, and a grip to resize the room it's in.
How to use it: [Devices, in depth](https://curlytail-pegboard.pages.dev/#/devices-guide), in the playground.

| File                            | What it is                                                                          |
| ------------------------------- | ----------------------------------------------------------------------------------- |
| `index.ts`                      | The entry                                                                           |
| `scripts/devices.ts`            | `DEVICES`, the device for a room's width, on a platform, and its whole size         |
| `scripts/useFitScale.ts`        | `useFitScale`: how much to scale something to fit an element, never bigger          |
| `scripts/useDeviceChoice.ts`    | `useDeviceChoice`: the device, platform, 3D, zoom and a panel's width, remembered   |
| `scripts/framePermissions.ts`   | `FRAME_ALLOW`, an `<iframe allow>` that lets a framed page reach localhost          |
| `components/DeviceFrame/`       | The device at its own size, with what's on its screen, tilted or spun in            |
| `components/WidthHandle/`       | A grip on an edge that sets a width                                                 |
| `components/DevicePanel/`       | A page on a device in a panel slid in, with the device's bar and a grip to widen it |
| `components/IosAppChrome/`      | A native app's chrome on iOS, as shapes round the page                              |
| `components/MaterialAppChrome/` | A native app's chrome on Android, by Material 3's measures                          |

Its types are in `src/types/devices.ts`.

## Changing it

- It's plain UI, and knows nothing of what's on the screen.
- Turned, the device's edge and buttons are a slab behind it, in a 3D context of their own. The front with its screen
  isn't in it, because Chrome doesn't send the wheel into a frame inside `preserve-3d`, so a page on it still scrolls.
- `FRAME_ALLOW` exists because Chrome's Local Network Access stops a public site's frame reaching `localhost`.
