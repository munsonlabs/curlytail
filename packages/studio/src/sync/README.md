# studio/src/sync

The editor page's library, kept in step with the server: each is pegboard's `useSynced` over the server's client, as
the editor's `useLayouts` is.

| File                 | What it keeps                                                           |
| -------------------- | ----------------------------------------------------------------------- |
| `useDrafts.ts`       | `useDrafts(client, library, { seed })`: its widgets                     |
| `useLibraryTheme.ts` | `useLibraryTheme(client, library)`: its own token values over the kit's |
| `useLibraryIcons.ts` | `useLibraryIcons(client, library)`: its icon set, `{ base, custom }`    |

- `useDrafts` brings the widgets up to the version this Curlytail writes, as the client does. None start from `seed`.
- `useLibraryTheme` keeps the library's own token values, for every widget.
