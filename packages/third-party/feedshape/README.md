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

| Export                                                                         | What it is                                                                          |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `summariseFeed(items, keyOf)`                                                  | What the items are made of: their switching fields, shared tags and lists of others |
| `spreadOf(items, most, keyOf, feedOf)`                                         | At most `most` items, picked so a few show as much as they can                      |
| `FeedSummary`, `SwitchField`, `SharedTags`, `ListOfOthers`, `Counted`, `KeyOf` | What `summariseFeed` answers, its parts, and an item's key                          |

**`summariseFeed`** says how many items there are, and three things about them:

- `fields`: the fields that switch between a few values, such as a kind, a flag or a size. A field every item has the
  same, or one each item has its own, isn't one. Each value comes with how many items have it.
- `tags`: the words in a list that several items share, such as a class. A topic only one item has isn't one.
- `lists`: the lists that name other items by `keyOf` (their `id`).

**`spreadOf`** picks each item for showing the most that isn't shown yet: a value of a field, or a shared word. So a few
items show the rare kinds as well as the common. Given `feedOf`, an item's feed is one more thing to show, so every feed
has some items in.

It looks three levels into an item. A value is a choice when it's `true`, `false` or a few words, never prose.

`src/` holds `choices.ts` (the values in an item, and where they are), `summary.ts` (`summariseFeed`), `spread.ts`
(`spreadOf`) and `types.ts`.
