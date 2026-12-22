# studio/src/phone

The app on a phone, from the header: the phone button and the panel it opens. It shows the app's page on a library
(the host's `phoneFor(library)`), or the studio's own page with none open, as a reader gets it.

| File                | What it is                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| `PhoneButton.vue`   | The phone button (`folded`: only the panel, opened from the header's ⋯ through `v-model:open`) |
| `PhonePanel.vue`    | The panel, in pegboard's `BaseSlideover`, with the page in `PhonePreview`                      |
| `PhonePreview.vue`  | An app's page in pegboard's `DeviceFrame`, inside iOS's or Material's chrome                   |
| `usePageChoice.ts`  | Which release, samples feed and app the page is of, and its address                            |
| `usePhoneDevice.ts` | The device, platform, 3D and zoom, and the panel's width                                       |

## Changing it

- Preview is remembered in this browser, but shown only where the library has a release. A samples feed the library no
  longer has falls back to all of them. The app is the one picked by name and remembered, else the one it's edited with.
- The device, platform, 3D and zoom are remembered in this browser too: a reader's way of looking, not anything a
  library keeps.
- The panel is as wide as its device needs, or as far as its left edge is dragged. Short of room, its controls fold
  into one menu (`EditorChoicesMenu`).
