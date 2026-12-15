# core/src/kit

What an app plugs in. A **kit** is a plain value, never a registry: its `sources` (what bindings read, by id), its
`blocks` (the built-ins and the app's own), its `themes` (the first its default) and `tokens` of its own, and its hooks, `guard` and `track` (`render/renderer.ts` runs them), so two
kits can share a page and a test makes its own.

| File                  | What it does                                                                                                                                                                                                                                                                                                          |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createKit.ts`        | `createKit(options)` checks and builds a kit, its guard and track kept as given: each source checked, ids unique and none a name a widget reads itself (`RESERVED_SOURCES`), each block with a type and a component and none a built-in's name, its themes and tokens (below). `extendKit` makes a new kit with more. |
| `checkedThemes.ts`    | `checkedThemes(themes)`: each checked by `defineTheme`, their ids their own; `lightTheme` alone for none                                                                                                                                                                                                              |
| `checkedTokens.ts`    | `checkedTokens(tokens)`: a kit's own tokens, each a new name of lowercase letters, digits and dashes, never one of Curlytail's (a kit sets those in a theme), with a default                                                                                                                                          |
| `checkedSource.ts`    | `checkedSource(source, what)`: a source as a kit keeps it, a composable's `use` made its `setup`, or a `[curlytail] …` sentence thrown for what's wrong                                                                                                                                                               |
| `defineSource.ts`     | `defineSource(source)`: a source checked as `createKit` checks it, for an app to write its own beside the kit                                                                                                                                                                                                         |
| `composableSource.ts` | `composableSource(source)`: the `setup` of a source made from a composable an app already has, called as a component would, with props `{ [as]: the item, index }` read live, and the context                                                                                                                         |
| `sources.ts`          | `sourcesIn(scope, specOf, setupWith)`: a kit's sources as they're read, each set up once, the first time, inside a scope (a widget's, `render/renderer.ts`)                                                                                                                                                           |
| `provide.ts`          | `provideKit(kit, context)` makes a kit, and its context, the default for every `<Widget>` below; `injectKit` and `injectContext` read them back                                                                                                                                                                       |

A kit is written by a programmer, so a mistake in it throws as it's made, not when a widget draws. Its lookups have no
prototype, so `sources.toString` is no source.

A source's `setup({ data, index, context })` runs the first time a binding reaches it, once per widget: a source nothing
reads never runs, and a feed of a hundred cards sets up only what each reads. It runs inside the widget's own effect
scope, so the computeds and watchers it makes stop when the widget unmounts. `data` and `index` are read-only refs of
the widget's props; `context` is as it was when it set up.
