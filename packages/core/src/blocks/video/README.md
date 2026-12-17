# core/src/blocks/video

The optional Video block, `@curlytail/core/video`: an entry of its own, so only an app that draws videos imports
[`@munsonlabs/video-player`](https://www.npmjs.com/package/@munsonlabs/video-player) (an optional peer), and even then
it loads apart, with its styles, the first time a video draws: a page that opens on none never downloads it. An app adds
it to its kit, `createKit({ blocks: [videoBlock] })`.

| File               | What it does                                                                                                                                                                                                                                                                  |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.ts`         | The entry: `videoBlock`, the spec with its component                                                                                                                                                                                                                          |
| `Video.vue`        | The block: the player's `VideoCard` playing `src` (http or https only), with its `poster`, `label`, `ratio`, `playInView` (muted, as a browser plays nothing else unasked), `muted` and `loop`; till the player's in, its poster at its ratio, so nothing moves when it comes |
| `player.ts`        | `usePlayer()`: the player once it's loaded, else nothing, a ref, so every video draws it when it comes; the first asks for it                                                                                                                                                 |
| `playerStyle.d.ts` | The player's stylesheet as a module, which its package ships no types for, referenced from `player.ts` so a package reading core from source has it too                                                                                                                       |

Its own tokens, `video-radius` and `video-bg`, are the kit's once it has the block. It can't be tapped: a tap is the
player's.
