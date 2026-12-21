# core/src/library

What a publisher writes and an app loads: a library of a kit's widgets. It's one file, or an index and a file per
widget, each loaded only when some data needs it. Nothing here draws.

| File              | What it does                                                                         |
| ----------------- | ------------------------------------------------------------------------------------ |
| `format.ts`       | What both halves share: the index's format, `LibraryError`, `hashText` and `hasVars` |
| `library.ts`      | `createLibrary`, `loadLibrary` and `createPublication`: a library and its files      |
| `indexSource.ts`  | Where an index comes from: fresh from the server, or kept from the last visit        |
| `entryLoader.ts`  | Each index entry loaded once, by file, however often it's asked for                  |
| `checker.ts`      | What checks the widgets of an index not stamped with this very kit                   |
| `layoutLoader.ts` | A library's layouts, read only once something asks                                   |
| `loader.ts`       | `createLibraryLoader(kit, indexUrl, options)`: a published library, loaded as needed |

**`format.ts`.**

- `INDEX_FORMAT` and `INDEX_VERSION`: what a published index is.
- `LibraryError`: thrown for what isn't a library at all.
- `hashText`: FNV-1a, a short name that changes whenever the text does.
- `hasVars`: whether a library has a look of its own.

**`library.ts`.**

- `createLibrary` puts a kit's widgets in one file, in order. With them go its kit's id, when it was published, its
  `vars`, its icon set (`icons`, what's well formed of it) and the `extensions` it adds to the kit (`extensionsOf`).
- `loadLibrary` reads one back, as JSON, its text, or a list of definitions. It keeps each widget that validates against
  the kit and skips the rest, each with its errors: not a definition, an id taken already, or `validateDefinition`'s.
  It throws a `LibraryError` only for what isn't a library, or a format or version it can't read.
- `createPublication` makes the files to publish a widget at a time. Each widget gets `widgets/<id>.<hash>.json`, saying
  the features it uses (`requires`). `index.json` comes last, naming each widget's file beside its id, `name` and
  `match`. It's stamped with the kit (`checked`, `kitStamp`) when every widget passes against it. A widget using one of
  the library's own components is checked with it, as it draws with it.
- Neither `createPublication` nor `createLibrary` keeps a copy's `template`: that's the studio's, never a reader's.

**`indexSource.ts`.**

- `readIndex` asks for the index fresh (`no-cache`). It refuses what isn't one, or one from a newer Curlytail. It keeps
  it in the app's `cache` (`localStorage`, say: `getItem` and `setItem`).
- `kept` is the one kept from the last visit, while it's younger than `maxAge` (a day), so a rollback never hides behind
  an old one. A cache that's full, refused or throws is as good as none.
- `readJson` reads any of the library's files. When the file doesn't answer, it throws a `LibraryError` naming it.

**`entryLoader.ts`.** An entry is loaded once however often it's asked for, even at once: the definition the entry
carries, else its file.

- One that validates goes in `loaded`. One that doesn't goes in `skipped`, with why, and is never drawn.
- One from an index stamped with this very kit (`checked`) isn't checked. The checker (`validateDefinition`) is loaded,
  beside the first file, only for an index that isn't.
- With the checker come the library's components (the entries with no `match`). Each widget is checked with them and the
  `Slot` (`checker.ts`), as it was published and as it draws, so only a widget wrong of its own is skipped.
- A file is read once, however it's asked for, to check with or as a widget.
- A request that fails is forgotten, so a later one tries again.

**`checker.ts`** is loaded only for an index that needs it. It holds `validateDefinition`, and `checkingKit`, the kit
with the library's components and the Slot (`withComponentSpecs`) to check with.

**`layoutLoader.ts`.** The layouts are read from the file its index names (`layouts`), once however often they're asked
for. Each is brought up as this Curlytail reads layouts. One from a newer Curlytail, or using a feature it doesn't know,
is left out. An index that names none has none.

**`loader.ts`.** `createLibraryLoader(kit, indexUrl, { fetch, loadExtension, cache, maxAge })` reads the index at once
(`index`, `ready`, and `error` when it can't be read), then only what's asked for.

- A library whose index names extensions has them added to the kit (`withExtensions`, loaded only then) before `ready`
  settles, so no widget is checked or drawn before they're in. One that fails is in `failed`, with why, and a widget
  using its blocks is skipped.
- `pick(data, { except })` names a widget from the index's matches alone, past those `except` names.
- `load(id)` and `loadFor(data)` load one.
- `definitions` are those loaded, in the index's order, for `<Widget :definitions>`.
- `loadLayouts()` reads the library's layouts (`layouts`) the first time it's called, so an app with no layout never
  reads them.
- `kit` is the kit with the library's `vars` over its themes (`withVars`) and its icon set over the kit's
  (`withIcons`), and its `library`, `load` and `loadFor`. So a `<Widget>` drawn with it, or a Widget block inside one,
  loads what it draws the first time it's drawn.
- With a `cache`, a page opened again draws from the last visit's index at once, and takes the server's as it answers.
  One it can't take (from a newer Curlytail, say) leaves the kept one drawing, and `error` says why.
- `refresh()` reads the index again and takes it when it's changed. The widgets drawn now are loaded from it before it
  does, so nothing goes blank.

A file's name changes whenever what's in it does, so a file at a given name never changes. A browser or a CDN can keep
it for good, and publishing again costs readers only the index and the widgets that changed.

A library is published long after the app that reads it was built. So each widget is brought up as it's read
(`readDefinition`), never rewritten. One this app's kit can't draw, or from a newer Curlytail, is skipped, with why, and
the rest still draw.
