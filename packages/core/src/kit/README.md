# core/src/kit

What an app plugs in: a kit of sources, blocks, themes, tokens and hooks, checked as it's made. For a user:
[Kits and sources](https://curlytail-docs.pages.dev/core/concepts/kits-and-sources).

| File                  | What it does                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------------ |
| `createKit.ts`        | `createKit(options)` checks and builds a kit; `extendKit` makes a new kit with more              |
| `checkedBlock.ts`     | `checkedBlock(block)`: a kit's block as a kit keeps it, or a sentence for what's wrong           |
| `defineBlock.ts`      | `defineBlock(block)`: a kit's own block, checked as `createKit` checks it                        |
| `checkedIcons.ts`     | `checkedIcons(icons)` and `checkedIconSets(sets)`: a kit's own icons and icon sets               |
| `checkedReaders.ts`   | `checkedReaders(readers)`: a kit's readers by name                                               |
| `checkedThemes.ts`    | `checkedThemes(themes)`: each checked by `defineTheme`; `lightTheme` alone for none              |
| `checkedTokens.ts`    | `checkedTokens(tokens)`: a kit's own tokens, each with a default                                 |
| `checkedSource.ts`    | `checkedSource(source, what)`: a source as a kit keeps it                                        |
| `defineSource.ts`     | `defineSource(source)` and `defineContextSource(…)`: an app's own sources                        |
| `composableSource.ts` | `composableSource(source)`: a source made from a composable an app already has                   |
| `sources.ts`          | `sourcesIn`, `pathReader` and `freshScopes`: a kit's sources, set up as they're read             |
| `screenSource.ts`     | `screen.*`, the screen a widget's page is on: built into every kit, a kit's own taking its place |
| `builtinSources.ts`   | The sources every kit has (`screen`), and `isBuiltinSource(id)`                                  |
| `pageState.ts`        | `pageStateOf` and `forgetPageState`: what a source's `page` made for a context, shared by a page |
| `kitManifest.ts`      | `kitManifest(kit)`: what a kit can draw, as JSON, and `kitStamp(kit)`, its hash                  |
| `manifestKit.ts`      | `manifestKit(manifest, definitions)`: a kit of a build's blocks as specs alone                   |
| `manifestProblems.ts` | `manifestProblems(manifest, definition, definitions)`: what a build couldn't draw of a widget    |
| `buildProblems.ts`    | `buildProblems(builds, widgets, layouts)`: what each build out there couldn't draw               |
| `provide.ts`          | `provideKit(kit, context)`: the default kit and context for every `<Widget>` below               |

## Changing it

- **A kit is a plain value, never a registry**, so two kits can share a page and a test makes its own. Its lookups have
  no prototype, so `sources.toString` is no source.
- A kit is written by a programmer, so a mistake throws a `[curlytail] …` sentence as it's made, not when a widget
  draws. `blockProblem` answers the same sentence without throwing, for a block an extension brings.
- `checkedBlock.ts` names every key a block may have. One added to a spec is added there, or the block is refused.
  `inspector` is the editor's to read, and left out of the manifest.
- A block's own `tokens` are the kit's, after those it names itself, so an editor lists them with the kit's and every
  widget's root sets their defaults. A kit's own token never takes one of Curlytail's names.
- **A reader with `headers` names its `origins`**, as a widget's address can come from an item's data. `fetchAnswer`
  refuses any other before it asks for them, so a login is never sent where an item points.
- **A source is set up once per widget**, the first time a binding reaches it (`sources.ts`), in the widget's effect
  scope, so a feed of a hundred cards sets up only what each reads. `data` and `index` are read-only refs.
- **A context source** (`open`) is the only kind a page with no item reads, so an item's source is never set up with
  none. A path it doesn't declare still reads, and validation warns of it.
- **The manifest** (`kitManifest.ts`) is what an app's build keeps: its blocks' specs, sources' fields, tokens, readers,
  the format it reads and the features it knows. It leaves out themes. `kitStamp` changes once any of it does, though
  not when the blocks are only added in another order.
- A release is checked against a manifest of each build installed (`manifestProblems.ts`, `buildProblems.ts`), never the
  kit in the studio: readers have the app they installed, which may lack a block, a prop or a reader.
