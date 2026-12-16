# editor/src/fetch

The Data tab (`U`): the open widget's own data from URLs, its `fetch`, read inside as `fetch.<name>.data`, `.loading`
and `.failed`. A component fetches nothing.

| File             | What it is                                                                                                                                                                                                                                                                                                             |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FetchPanel.vue` | Each fetch, and one more                                                                                                                                                                                                                                                                                               |
| `FetchRow.vue`   | One fetch: its name (kept while anything reads it), its URL typed with `{{paths}}` or bound to one the data holds, how often it's asked again, the kit's reader, what's wrong with it (its issues), and Try it: asked live with the sample drawn (`fetchAnswer`), its answer listed as paths to bind, or why it failed |
| `fetchEdit.ts`   | Pure edits to a copy: a fetch added under a free name, a field set (a typed URL and a bound one never both), renamed, removed, and how many places read it                                                                                                                                                             |
| `answerPaths.ts` | An answer as paths to bind, a list by its first item                                                                                                                                                                                                                                                                   |
