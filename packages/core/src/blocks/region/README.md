# core/src/blocks/region

A region: a spot an app leaves on its page for editors to fill, with what the app allows there and no more.

| File         | What it does                                                                     |
| ------------ | -------------------------------------------------------------------------------- |
| `index.ts`   | `createRegionBlock({ type, accepts, max })`: the block, `Region` by default      |
| `Region.vue` | What it draws: its blocks in a column, `gap` apart, and nothing while it's empty |

The block is a container whose default slot has the rule it's given. A spot nobody filled draws nothing, so it takes no
room.
