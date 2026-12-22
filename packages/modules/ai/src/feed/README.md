# ai/src/feed

What a feed of JSON items is made of, for a model building widgets for it: which fields switch between a few values,
which words several items share, which lists name other items, and a few items that show as much of it as a few can.
It knows nothing of what the items are, and fetches nothing. The requests (`../requests/`) and `evaluate` use it.

| File         | What it is                                                                                    |
| ------------ | --------------------------------------------------------------------------------------------- |
| `index.ts`   | What the rest of the module imports: `summariseFeed`, `spreadOf` and their types              |
| `summary.ts` | `summariseFeed(items, keyOf)`: their switching fields, shared tags and lists of others        |
| `spread.ts`  | `spreadOf(items, most, keyOf, feedOf)`: at most `most` items, so a few show as much as can be |
| `choices.ts` | The values in an item, and where they are                                                     |
| `types.ts`   | `FeedSummary`, `SwitchField`, `SharedTags`, `ListOfOthers`, `Counted` and `KeyOf`             |

**`summariseFeed`** says how many items there are, and three things about them:

- `fields`: the fields that switch between a few values, such as a kind, a flag or a size. A field every item has the
  same, or one each item has its own, isn't one. Each value comes with how many items have it.
- `tags`: the words in a list that several items share, such as a class. A topic only one item has isn't one.
- `lists`: the lists that name other items by `keyOf` (their `id`).

**`spreadOf`** picks each item for showing the most that isn't shown yet: a value of a field, or a shared word. So a few
items show the rare kinds as well as the common. Given `feedOf`, an item's feed is one more thing to show, so every feed
has some items in.

It looks three levels into an item. A value is a choice when it's `true`, `false` or a few words, never prose.
