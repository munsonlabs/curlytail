# core/src/library

What a publisher writes and an app loads: a library of a kit's widgets, as an index, a file per widget and a bundle of
them all, each loaded only when some data needs it. Nothing here draws. For a user:
[Libraries](https://curlytail-docs.pages.dev/core/concepts/libraries).

| File              | What it does                                                                                              |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| `format.ts`       | What both halves share: the index's format and its `indexEntry`, `LibraryError`, `hashText` and `hasVars` |
| `library.ts`      | `createPublication`: a library as its files, an index, a file per widget and a bundle                     |
| `indexSource.ts`  | Where an index comes from: fresh from the server, or kept from the last visit                             |
| `entryLoader.ts`  | Each index entry loaded once, by file, from the bundle while it's small enough                            |
| `drawable.ts`     | What drawing a widget or a layout reads without looking, checked as each is loaded                        |
| `checker.ts`      | What checks the widgets of an index not stamped with this very kit                                        |
| `layoutLoader.ts` | A library's layouts, read only once something asks                                                        |
| `heights.ts`      | Each widget's height as it last drew at each width, kept beside the index for a skeleton                  |
| `whenIdle.ts`     | `whenIdle()`: once the page has nothing better to do                                                      |
| `pageStorage.ts`  | `pageStorage`: the page's `localStorage` as a loader's cache, or nothing where it has none or refuses it  |
| `loader.ts`       | `createLibraryLoader(kit, indexUrl, options)`: a published library, loaded as needed                      |

## Changing it

- **A file's name changes whenever what's in it does** (`hashText`), so a file at a name never changes. A browser or a
  CDN keeps it for good, and publishing again costs readers only the index and the widgets that changed.
- **Nothing published is rewritten.** Each widget is brought up as it's read (`readDefinition`). One this app's kit
  can't draw, or from a newer Curlytail, is skipped with why, and the rest still draw.
- `skipped` is kept by file and read over the index drawn now, so a widget fixed since, which is another file, isn't in
  it.
- `LibraryError` is thrown only for what isn't a library at all, or a format or version it can't read. Everything else
  is a skipped widget with its errors.
- The index is read fresh (`no-cache`). One kept from the last visit is used only while it's younger than a day, so a rollback never hides behind an old one. A cache that's full, refused or throws is as good as none.
- **The checker is loaded only when it's needed** (`checker.ts`): for an index not stamped `checked` with this very kit,
  and the console says so, as it costs every reader's device.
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
- `refresh()` loads the widgets drawn now from the new index before taking it, so nothing goes blank. A widget on
  screen takes it once it's off screen (`render/heldWhileSeen.ts`), unless the loader is a preview's
  (`drawsChangesAtOnce`).
- **A drawn widget tells its library its height** at its width (`render/widgetReports.ts`), kept to the nearest 50px
  under `curlytail-heights:` in the same `cache` as the index. `heightFor(id, width)` answers it for a skeleton.
- `warm(items)` waits for the page to be idle, then asks for every widget the items pick at once, or every widget the
  index lists with none given, so a page's first screen comes first and a widget scrolled to is in before it's seen.
- **The bundle is read only for the first index** a widget is loaded from, and only up to `MOST_BUNDLED` (50 kB of
  JSON, about what a first round trip carries gzipped). After that, a widget it hasn't got is read from its own file.
- A widget from the bundle goes through `take` as one from its file does: drawable, checked, or skipped with why. The
  bundle names each by its file's path from the bundle, so a channel's index pointing elsewhere still finds them.
- A bundle that can't be read leaves each widget to its own file. The index's `bundle` is an optional field, so an
  older reader skips it and the index's version stays 1.
- A copy's `template` is the studio's, never a reader's: `createPublication` doesn't keep it.
