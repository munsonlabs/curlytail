# webviews/clips/src

`main.ts` starts the app's bridge, then mounts `App.vue` with it and where its install is. `page.css` puts black behind
the page, as a clip fills the screen.

| File       | What it is                                                                        |
| ---------- | --------------------------------------------------------------------------------- |
| `App.vue`  | The clips, one a screen: which is in view, the feed's next page near the last one |
| `Clip.vue` | One clip: its video, playing while it's in view, and its parts over it            |
| `types/`   | Lets TypeScript read `.vue` imports and `CURLYTAIL_INSTALL`                       |

- `App.vue` takes the clips from the bridge's stories (`clipsIn`), loads the parts through `useWebview` with the clips'
  kit (`example-kit/clips`), and opens on the clip `?clip=` names.
- `Clip.vue` plays its video muted till the reader turns the sound on (`clip.muted`, shared by every clip), and a tap on
  it pauses it. A video that won't play keeps its picture.
- A part's ground is dark for the editor's canvas, where no clip plays behind it. `Clip.vue` makes it clear, so the clip
  shows through.
