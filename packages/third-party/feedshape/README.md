<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/packages/main/docs/public/brand/marks/labs.svg" width="176" height="176" alt="Munson Labs Feedshape">

# @munsonlabs/feedshape

</div>

What a feed of JSON items is made of, for a model building something for it: which fields switch between a few
values, which words several items share, which lists name other items, and a few items that show as much of it as a
few can. It knows nothing of what the items are, and fetches nothing.

```ts
import { spreadOf, summariseFeed } from '@munsonlabs/feedshape'

const summary = summariseFeed(items, (item) => item.id)
// { samples: 16, fields: [{ path: 'type', values: { article: 12, header: 2 } }], tags: [...], lists: [{ path: 'ids', samples: 2 }] }
const shown = spreadOf(items, 20, (item) => item.id)
```

| Export                                                                         | Does                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `summariseFeed(items, keyOf)`                                                  | How many items there are; `fields`, those that switch between a few values (a kind, a flag, a size: not one every item has the same, nor one each has its own), each value with how many have it; `tags`, the words in a list several share (a class, not a topic one item has); `lists`, the lists naming other items by `keyOf` (their `id`). |
| `spreadOf(items, most, keyOf, feedOf)`                                         | At most `most` of them, each picked for showing the most not shown yet (a value of a field, a shared word), so a few show the rare kinds as well as the common; with `feedOf`, an item's feed is one more thing to show, so every feed has some in.                                                                                             |
| `FeedSummary`, `SwitchField`, `SharedTags`, `ListOfOthers`, `Counted`, `KeyOf` | What `summariseFeed` answers, its parts, and an item's key.                                                                                                                                                                                                                                                                                     |

It looks three levels into an item; a value is a choice when it's `true`, `false` or a few words, never prose.
`src/` is `choices.ts`, the values in an item and where; `summary.ts`, `summariseFeed`; `spread.ts`, `spreadOf`; and
`types.ts`.
