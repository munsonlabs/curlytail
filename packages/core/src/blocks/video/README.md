# core/src/blocks/video

The optional Video block, `@curlytail/core/video`. It's an entry of its own, so only an app that draws videos imports
[`@munsonlabs/video-player`](https://www.npmjs.com/package/@munsonlabs/video-player) (an optional peer). Even then it
loads apart, with its styles, the first time a video draws, so a page that opens on none never downloads it. An app adds
it to its kit, `createKit({ blocks: [videoBlock] })`.

| File               | What it does                                                              |
| ------------------ | ------------------------------------------------------------------------- |
| `index.ts`         | The entry: `videoBlock`, the spec with its component                      |
| `Video.vue`        | The block: the player's `VideoCard` playing `src` (http or https only)    |
| `player.ts`        | `usePlayer()`: the player once it's loaded, else nothing                  |
| `playerStyle.d.ts` | The player's stylesheet as a module, as its package ships no types for it |

**`Video.vue`** takes a `poster`, `label`, `ratio`, `playInView`, `muted` and `loop`. `playInView` plays muted, as a
browser plays nothing else unasked. Until the player's in, it shows its poster at its ratio, so nothing moves when the
player comes.

**`player.ts`.** The player is a ref, so every video draws it when it comes. The first video asks for it.

**`playerStyle.d.ts`** is referenced from `player.ts`, so a package reading core from source has it too.

Its own tokens, `video-radius` and `video-bg`, are the kit's once it has the block. It can't be tapped: a tap is the
player's.
