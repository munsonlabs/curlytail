# core/src/blocks/region

A region: a spot an app leaves on its page for editors to fill, with what the app allows there and no more.

| File         | What it does                                                                       |
| ------------ | ---------------------------------------------------------------------------------- |
| `index.ts`   | `createRegionBlock({ type, accepts, max })`: the block, `Region` by default        |
| `Region.vue` | What it draws: its blocks in a column, `gap` apart, and nothing to see while empty |

The block is a container whose default slot has the rule it's given. A spot nobody filled is drawn hidden (`is-empty`),
so it takes no room, and a page the studio frames on its drafts can show it as a place to drop.
