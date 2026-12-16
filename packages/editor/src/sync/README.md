# editor/src/sync

A library's parts kept in step with the server, each pegboard's `useSynced` over the server's client (`@curlytail/sdk`'s,
or anything with the same functions): loaded once, saved a moment after each change (a burst of typing is one save,
with the revision it was loaded at, so a save from an older copy is refused), a change still waiting saved at once when
the page is left or hidden, and what went wrong in `saveError` (with `retry()`) and `conflict`, for pegboard's
`SaveProblem`. On a conflict the copy being edited is kept, and nothing more is saved over the other's.

| File                 | What it keeps                                                                                                                                  |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `useDrafts.ts`       | `useDrafts(client, library, { seed })`: its widgets, as the client brings them up to the version this Curlytail writes; none start from `seed` |
| `useLayouts.ts`      | `useLayouts(client, library, { seed })`: its layouts; a library that never had any starts from `seed`, one emptied stays empty                 |
| `useLibraryTheme.ts` | `useLibraryTheme(client, library)`: its own token values over the kit's, for every widget                                                      |
| `useLibraryIcons.ts` | `useLibraryIcons(client, library)`: its icon set, `{ base, custom }`                                                                           |
