# core/src/library

What a publisher writes and an app loads: a library of a kit's widgets, as an index and a file per widget, each loaded
only when some data needs it. Nothing here draws. For a user:
[Libraries](https://curlytail-docs.pages.dev/core/concepts/libraries).

| File              | What it does                                                                         |
| ----------------- | ------------------------------------------------------------------------------------ |
| `format.ts`       | What both halves share: the index's format, `LibraryError`, `hashText` and `hasVars` |
| `library.ts`      | `createPublication`: a library as its files, an index and a file per widget          |
| `indexSource.ts`  | Where an index comes from: fresh from the server, or kept from the last visit        |
| `entryLoader.ts`  | Each index entry loaded once, by file, however often it's asked for                  |
| `drawable.ts`     | What drawing a widget or a layout reads without looking, checked as each is loaded   |
| `checker.ts`      | What checks the widgets of an index not stamped with this very kit                   |
| `layoutLoader.ts` | A library's layouts, read only once something asks                                   |
| `loader.ts`       | `createLibraryLoader(kit, indexUrl, options)`: a published library, loaded as needed |

## Changing it

- **A file's name changes whenever what's in it does** (`hashText`), so a file at a name never changes. A browser or a
  CDN keeps it for good, and publishing again costs readers only the index and the widgets that changed.
- **Nothing published is rewritten.** Each widget is brought up as it's read (`readDefinition`). One this app's kit
  can't draw, or from a newer Curlytail, is skipped with why, and the rest still draw.
- `skipped` is kept by file and read over the index drawn now, so a widget fixed since, which is another file, isn't in
  it.
- `LibraryError` is thrown only for what isn't a library at all, or a format or version it can't read. Everything else
  is a skipped widget with its errors.
- The index is read fresh (`no-cache`). One kept from the last visit is used only while it's younger than `maxAge` (a
  day), so a rollback never hides behind an old one. A cache that's full, refused or throws is as good as none.
- **The checker is loaded only when it's needed** (`checker.ts`): for an index not stamped `checked` with this very kit.
  Widgets are checked with the library's components and the Slot, so only one wrong of its own is skipped. What
  drawing reads (`drawable.ts`) is checked even so, kept small as every reader loads it.
- An index whose entries aren't each `{ id, file, match }` isn't one; a `match` that isn't a list matches nothing.
- A component's entry says `kind: 'component'`. No item is matched to it, nor placed by it, though it has no `match`.
- **A widget is loaded with the components it's built from**, and theirs, so `load` never answers one whose blocks
  aren't in: a page drawing it alone, as `<curlytail-widget>` does, needn't know which components it names.
- An entry or a file is loaded once however often it's asked for, even at once. A request that fails is forgotten, so a
  later one tries again.
- Extensions an index names are added to the kit before `ready` settles, so no widget is checked or drawn before
  they're in. Layouts are read only once `loadLayouts()` is called.
- `refresh()` loads the widgets drawn now from the new index before taking it, so nothing goes blank.
- A copy's `template` is the studio's, never a reader's: `createPublication` doesn't keep it.
