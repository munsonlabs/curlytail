# core/src/kit

What an app plugs in. A **kit** is a plain value, never a registry, so two kits can share a page and a test makes its
own. It holds:

- its `sources`, what bindings read, by id;
- its `blocks`, the built-ins and the app's own;
- its `themes` (the first its default) and `tokens` of its own;
- its hooks: `guard` and `track` (`render/renderer.ts` runs them), and `srcsetFor` (an Image asks it).

| File                  | What it does                                                                            |
| --------------------- | --------------------------------------------------------------------------------------- |
| `createKit.ts`        | `createKit(options)` checks and builds a kit; `extendKit` makes a new kit with more     |
| `checkedBlock.ts`     | `checkedBlock(block)`: a kit's block as a kit keeps it, or a sentence for what's wrong  |
| `defineBlock.ts`      | `defineBlock(block)`: a kit's own block, checked as `createKit` checks it               |
| `checkedIcons.ts`     | `checkedIcons(icons)` and `checkedIconSets(sets)`: a kit's own icons and icon sets      |
| `checkedReaders.ts`   | `checkedReaders(readers)`: a kit's readers by name                                      |
| `checkedThemes.ts`    | `checkedThemes(themes)`: each checked by `defineTheme`; `lightTheme` alone for none     |
| `checkedTokens.ts`    | `checkedTokens(tokens)`: a kit's own tokens, each with a default                        |
| `checkedSource.ts`    | `checkedSource(source, what)`: a source as a kit keeps it                               |
| `defineSource.ts`     | `defineSource(source)` and `defineContextSource(…)`: an app's own sources               |
| `composableSource.ts` | `composableSource(source)`: a source made from a composable an app already has          |
| `sources.ts`          | `sourcesIn(scope, specOf, setupWith)`: a kit's sources as they're read                  |
| `kitManifest.ts`      | `kitManifest(kit)`: what a kit can draw, as JSON, and `kitStamp(kit)`, its hash         |
| `manifestKit.ts`      | `manifestKit(manifest, library)`: a kit of a build's blocks as specs alone              |
| `manifestIssues.ts`   | `manifestIssues(manifest, definition, library)`: what a build couldn't draw of a widget |
| `buildIssues.ts`      | `buildIssues(builds, widgets, layouts)`: what each build out there couldn't draw        |
| `provide.ts`          | `provideKit(kit, context)`: the default kit and context for every `<Widget>` below      |

**`createKit.ts`.** Its guard and track are kept as given. Its `srcsetFor` must be a function, else it throws a
`[curlytail]` sentence. It checks:

- each source (`open` true or false), the ids unique and none a name a widget reads itself (`RESERVED_SOURCES`);
- each block (`checkedBlock.ts`), none with a built-in's name;
- its themes and tokens (below), with each block's own `tokens` after the kit's.

**`checkedBlock.ts`.** `blockProblem` answers the sentence alone, for a block an extension brings. A block's type must
be a name, and it may have only the keys a block has:

- `type`;
- `label`, `description`, `icon` and `group`, the words an editor shows it by;
- `component`, `container`, `clickable`, `repeats`, `slots`, `props` and `events`;
- `handle`, true or false: whether its component is given the widget's handle (`../render/`);
- `tokens`;
- `retired`, `true` or the type replacing it;
- `inspector`, how an editor offers it: `{ simple: { props, style } }`, the props and styles Simple mode shows, the
  editor's to read.

`container` is true or false when it says; a block that doesn't say has no children. Each prop is typed (an enum with
its options). Each slot is by name, with a list of types it `accepts` and a whole `max`. Each event is named as its
component emits it, never `click`.

**`defineBlock.ts`** is for a kit to write its block beside its component.

**`checkedIcons.ts`.** `checkedIcons` checks a kit's own icon set has something in it. `checkedIconSets` checks its own
sets by id: each has a `url(name)` and a `transform` that's a function, and is labelled by its id unless it says.

**`checkedReaders.ts`.** Each reader's name is letters and digits. It has `headers`, `read` or both, as functions, and a
`label` in words.

**`checkedTokens.ts`.** Each is a new name of lowercase letters, digits and dashes, never one of Curlytail's (a kit sets
those in a theme).

**`checkedSource.ts`.** A composable's `use` is made its `setup`. What's wrong throws a `[curlytail] …` sentence.

**`defineSource.ts`.** `defineSource` checks a source as `createKit` checks it, for an app to write its own beside the
kit. `defineContextSource({ id, label, fields })` makes the app's context a source of its own (`app` unless it says),
set up from the context alone, and open.

**`composableSource.ts`.** The source's `setup` calls the composable as a component would, with props
`{ [as]: the item, index }` read live, and the context.

**`sources.ts`.** Each source is set up once, the first time, inside a scope (a widget's, `render/renderer.ts`).

**`kitManifest.ts`.** The manifest is for an app's build to keep. It holds:

- each block's spec: its props, slots and events (its tokens are the kit's, and `inspector` is left out);
- its sources' fields and its tokens;
- its readers, by name and label;
- the widget format it reads, and the features it knows (`formats.features`).

It leaves out the kit's themes, which say how it looks. `kitStamp` is the same for the same kit, and another once any of
that changes.

**`manifestKit.ts`.** The kit holds the library's components too, to check a widget with. It draws nothing.

**`manifestIssues.ts`** reads the widget as that build would read it. Each issue is an error:

- a widget in a newer format than it reads;
- one using a feature it doesn't know;
- a block it hasn't got;
- a prop it doesn't know, set or in a variant;
- a reader it hasn't got.

`layoutManifestIssues` does the same for a layout: a feature it doesn't know.

**`buildIssues.ts`.** Each build is `{ name, manifest }`. Each issue names its `build` and its `part`, the widget or the
layout.

**`provide.ts`.** `injectKit` and `injectContext` read them back.

A block's own `tokens` (`{ name, default, description? }`, checked as the kit's are) are the kit's, after those it names
itself. So an editor lists them with the kit's, and every widget's root sets their defaults. A block's own `events`
(`{ vote: { description? } }`) are what its component emits. A widget binds each in `on` as it binds a tap
(`render/renderer.ts`).

A kit's `readers` are how its app reads an address a widget fetches, by name. A widget's JSON says only which
(`"reader": "feed"`), and the app keeps the rest:

- `headers({ url, context, data })` go with the request (a login, say);
- `read(answer, { url, context, data })` turns the JSON into the app's own shape.

Its `fetch` is what widgets fetch with (the app's own, past CORS, say), else the browser's.

A kit's `icons` is the set its widgets' icons draw from where a library has none (`withIcons` puts a library's over it).
Its `iconSets` are sets of its own a base can name, each with where its SVGs are, a `map` of names and a `transform` for
each SVG (`../blocks/icon/`).

A release is checked against a manifest of each build installed, not the kit in the studio. The studio's is the newest,
but readers have the app they installed, which may lack a block, a prop or a reader a widget now uses.

A kit is written by a programmer, so a mistake in it throws as it's made, not when a widget draws. Its lookups have no
prototype, so `sources.toString` is no source.

A source is the app's **context**, not an item's, when it's `open`, as `defineContextSource` makes one.

- A page, which has no item, reads only those (a layout's rules, `../layouts/`), so an item's source is never set up
  with none.
- A path it doesn't declare still reads, as the context may hold more than its fields say. Validation warns of it, as
  it may be misspelt.
- A field may say what it is (`description`) and the values it can be (`options`), for an editor to set the reader it
  draws for.

A source's `setup({ data, index, context })` runs the first time a binding reaches it, once per widget. A source nothing
reads never runs, and a feed of a hundred cards sets up only what each reads. It runs inside the widget's own effect
scope, so the computeds and watchers it makes stop when the widget unmounts. `data` and `index` are read-only refs of
the widget's props, and `context` is as it was when it set up.
