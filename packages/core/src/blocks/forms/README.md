# core/src/blocks/forms

`@curlytail/core/forms`: `searchBlock`, a search box. What searching does is the app's. The block emits `search` with
`{ query, sort }`, the words and the order picked, as a block event. The node binds it like a tap
(`on: { search: 'app.search' }`), and it goes past the kit's guard and is heard by its track.

| File         | What it does                                                           |
| ------------ | ---------------------------------------------------------------------- |
| `index.ts`   | The entry: `searchBlock`                                               |
| `Search.vue` | The words with a clear button, the orders to choose from, and a submit |

**`Search.vue`.**

- The orders it's given to choose from are `sorts`, a list of `{ value, label }`; the first, or `sort`, is picked.
- Submit sends nothing without words unless it `allowEmpty`.
- The order picker is as wide as the order it shows.
- `bar` draws them as one field, laid out to its own width. Under 360px the order goes under the words, across the bar.
- It has its own tokens: `search-border`, `-radius`, `-divider`, `-submit`, `-submit-text`, `-focus` and `-focus-text`.
