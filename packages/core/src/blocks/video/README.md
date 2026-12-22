# core/src/blocks/video

The optional Video block, `@curlytail/core/video`, drawn by
[`@munsonlabs/video-player`](https://www.npmjs.com/package/@munsonlabs/video-player), an optional peer. For a user:
[Entries](https://curlytail-docs.pages.dev/core/features/entries#optional-blocks).

| File               | What it does                                                              |
| ------------------ | ------------------------------------------------------------------------- |
| `index.ts`         | The entry: `videoBlock`, the spec with its component                      |
| `Video.vue`        | The block: the player's `VideoCard` playing `src` (http or https only)    |
| `player.ts`        | `usePlayer()`: the player once it's loaded, else nothing                  |
| `playerStyle.d.ts` | The player's stylesheet as a module, as its package ships no types for it |

## Changing it

- The player loads apart, with its styles, the first time a video draws, so a page that opens on none never downloads
  it. It's a ref, so every video draws it when it comes.
- Until the player's in, a video shows its poster at its ratio, so nothing moves when the player comes.
- `playerStyle.d.ts` is referenced from `player.ts`, so a package reading core from source has it too.
- It can't be tapped: a tap is the player's.
