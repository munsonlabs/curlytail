# editor/src/fetch

The Data tab (`U`): the open widget's own data from URLs, its `fetch`. Inside, it's read as `fetch.<name>.data`,
`.loading` and `.failed`. A component fetches nothing, and with no widget open the tab says to open one.

| File             | What it is                                                                        |
| ---------------- | --------------------------------------------------------------------------------- |
| `FetchPanel.vue` | Each fetch, and one more                                                          |
| `FetchRow.vue`   | One fetch: its name, its URL, how often it's asked again, its reader, and Try it  |
| `fetchEdit.ts`   | Pure edits to a copy: a fetch added, set, renamed or removed                      |
| `answerPaths.ts` | An answer as paths to bind, each with its type, a list by its first item          |
| `useTried.ts`    | Part of the state: what each widget's fetches answered when tried, and `valuesAt` |
| `triedValues.ts` | What a widget's fetches answered, as values to bind                               |

**`FetchRow.vue`.**

- Its name is kept while anything reads it.
- Its URL is typed with `{{paths}}`, or bound to one the data holds.
- It has the kit's reader, and what's wrong with it (its issues).
- Try it asks it live with the sample drawn (`fetchAnswer`). The answer is listed as paths to bind, and kept for the
  pickers (`setTried`). Or it says why it failed.

**`fetchEdit.ts`.** A fetch is added under a free name. A typed URL and a bound one are never both set. It also says
how many places read a fetch.

**`useTried.ts`.** `valuesAt` is what a node can read, with what the fetches answered that the node doesn't spell out,
for every picker that binds.

**`triedValues.ts`** gives each value with an example, and only for the fetches the widget still has. Inside a repeat
over a fetched list, it gives the item's fields as the first item had them.
