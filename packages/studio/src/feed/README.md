# studio/src/feed

The feed on a phone, from the header: the phone button and the panel it opens. It shows the app's page on a library
(the host's `phoneFor(library)`), or the studio's feed with none open, as a reader gets it.

| File               | What it is                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| `FeedButton.vue`   | The phone button (`folded`: only the panel, opened from the header's ⋯ through `v-model:open`) |
| `FeedPreview.vue`  | The panel, in pegboard's `BaseSlideover`, with the page in the editor's `PhonePreview`         |
| `useFeedChoice.ts` | Which release, feed and app the page is of, and its address                                    |
| `useFeedDevice.ts` | The device, platform, 3D and zoom, and the panel's width                                       |

**The panel.** Its device, platform, 3D and zoom are picked with pegboard's `EditorChoice` and `EditorSegmented`. It
shows Live, or Preview where the library has a release there, and one of its feeds or all of them. It shows one of the
apps the library is installed in, and can be reloaded or opened in a tab. Dragging its left edge makes room for a wider
device. Short of room, the controls fold into one menu (`EditorChoicesMenu`).

**The choices.** Preview is remembered in this browser, but shown only where there's a release. A feed the library no
longer has falls back to all of them. The app is the one picked by name and remembered, else the one the library's
edited with.

**The device.** The device, platform, 3D and zoom are remembered in this browser: a reader's way of looking, not
anything a library keeps. The panel is as wide as its device needs, or as far as its edge is dragged, and the device
follows it.
