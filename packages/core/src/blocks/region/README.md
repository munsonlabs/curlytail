# core/src/blocks/region

A region: a spot an app leaves on its page for editors to fill, with what the app allows there and no more.

| File         | What it does                                                                                                                        |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| `index.ts`   | `createRegionBlock({ type, accepts, max })`: the block, `Region` by default, a container whose default slot has the rule it's given |
| `Region.vue` | What it draws: its blocks in a column, `gap` apart, and nothing at all while it has none, so a spot nobody filled takes no room     |
