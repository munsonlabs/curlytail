# core/src/blocks/forms

`@curlytail/core/forms`: `searchBlock`, a search box whose searching is the app's. For a user:
[Entries](https://curlytail-docs.pages.dev/core/features/entries#optional-blocks).

| File         | What it does                                                           |
| ------------ | ---------------------------------------------------------------------- |
| `index.ts`   | The entry: `searchBlock`                                               |
| `Search.vue` | The words with a clear button, the orders to choose from, and a submit |

## Changing it

- It emits `search` with `{ query, sort }` as a block event, so it goes past the kit's guard and is heard by its track.
- `bar` lays it out to its own width: under 360px the order goes under the words.
