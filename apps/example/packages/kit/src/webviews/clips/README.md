# kit/src/webviews/clips

The clips' kit, `example-kit/clips`. The clips are a webview: short videos the app opens whole, a reader swiping
through them. Its kit is the example's kit with what only the clips have: their source and the areas over a clip.

| File        | What it holds                                                                                           |
| ----------- | ------------------------------------------------------------------------------------------------------- |
| `index.ts`  | `clipsWebview`, the clips' widgets, samples, `clipsIn(stories)` and `clipChoicesOf`                     |
| `source.ts` | `clipSource`, `clip.*`: a clip's likes, comments and sound, following its maker, and muting             |
| `ai.ts`     | `clipsAi`: its words for the AI, a guide in `clip.*` words and changes to its parts, no widgets to make |
| `area.ts`   | `clipAreaBlock`, `ClipArea`: a region over a clip, taking what suits an overlay                         |
| `widgets/`  | The parts' widgets, as JSON                                                                             |

**`index.ts`.** `clipsWebview` adds the clip source and area to the app's kit, and names what the page draws.
`clipsIn` takes each video from the stories, and each a carousel holds, in the feed's order.

**`source.ts`** keeps what the reader liked and followed, and whether the clips are muted, as its `page`. So every clip
of one page shares it, a new page starts afresh, and the page reads it too (`clipChoicesOf`). A count reads short,
`12.4K`.

**`area.ts`.** A `ClipArea` takes text, buttons, icon buttons, avatars, badges, icons, images, links, times and stacks.
