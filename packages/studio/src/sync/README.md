# studio/src/sync

The editor page's library, kept in step with the server: each is pegboard's `useSynced` over the server's client, as
the editor's `useLayouts` is ([Saving](https://curlytail-pegboard.pages.dev/#/saving) on the playground).

| File                 | What it keeps                                                           |
| -------------------- | ----------------------------------------------------------------------- |
| `useDrafts.ts`       | `useDrafts(client, library, { seed })`: its widgets                     |
| `useLibraryTheme.ts` | `useLibraryTheme(client, library)`: its own token values over the kit's |
| `useLibraryIcons.ts` | `useLibraryIcons(client, library)`: its icon set, `{ base, custom }`    |

A library with no widgets starts from `useDrafts`' `seed`, where it's given one, and otherwise stays empty.
