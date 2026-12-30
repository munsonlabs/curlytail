# kit/src/clips

The clips' kit, `example-kit/clips`. The clips are a webview: short videos the app opens whole, a reader swiping
through them. Its kit is the example's kit with what only the clips have: their source and the areas over a clip.

| File        | What it holds                                                                               |
| ----------- | ------------------------------------------------------------------------------------------- |
| `index.ts`  | `withClips(kit)`, and the clips' widgets, parts, samples and `clipsIn(stories)`             |
| `source.ts` | `clipSource`, `clip.*`: a clip's likes, comments and sound, following its maker, and muting |
| `area.ts`   | `clipAreaBlock`, `ClipArea`: a region over a clip, taking what suits an overlay             |
| `widgets/`  | The parts' widgets, as JSON                                                                 |

**`index.ts`.** `clipsParts` is what the page draws by name. `clipsIn` takes each video from the stories, and each a
carousel holds, in the feed's order.

**`source.ts`** keeps what the reader liked and followed, and whether the clips are muted, for the page's context. So
every clip of one page shares it, and a new page starts afresh. A count reads short, `12.4K`.

**`area.ts`.** A `ClipArea` takes text, buttons, icon buttons, avatars, badges, icons, images, links, times and stacks.
