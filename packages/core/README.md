<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/core.svg" width="176" height="176" alt="Curlytail Core">

# @curlytail/core

</div>

Widgets as data: JSON trees of blocks bound to an app's composables, drawn by `<Widget>`.

## Install

```bash
npm install @curlytail/core vue
```

Import core's stylesheet once, where the app starts. Core's built modules never load it themselves, so a server or a
script can import core with no CSS to handle.

```ts
import '@curlytail/core/style.css'
```

Its optional peers are for its optional blocks. Install `@munsonlabs/sigil` only to draw icons (`./icon`), and
`@munsonlabs/video-player` only to draw videos (`./video`). An app with neither builds without them
(`buildtools/checks/bareApp.ts`).

## Entries

| Entry           | What it is                                                                            |
| --------------- | ------------------------------------------------------------------------------------- |
| `.`             | What an app imports: `<Widget>`, a kit, its blocks and themes, and the library loader |
| `./editing`     | What an editor imports beside it, none of it in both                                  |
| `./definitions` | What a server or a script reads widgets with, nothing of Vue's in it                  |
| `./layout`      | What an app placing items in layouts imports beside the main entry                    |
| `./icon`        | The optional blocks that draw icons                                                   |
| `./extensions`  | Kit extensions: blocks a library brings, built apart from the app                     |
| `./video`       | The optional Video block, `videoBlock`                                                |
| `./embeds`      | What a widget embeds, each block made by a kit with its own say                       |
| `./forms`       | `searchBlock`, a search box emitting `search`, its words and the order picked         |
| `./starter`     | `starterComponents`, JSON components any kit's library can start from                 |
| `./element`     | Widgets on any page, Vue inside: `<curlytail-widget>` and `<curlytail-layout>`        |
| `./style.css`   | Core's stylesheet: every token's default and every block's CSS                        |
| `./shared`      | What a host shares with code built without Vue and Curlytail (an app's studio entry)  |

**`.`**, the main entry, exports:

- `<Widget>`, and `NestedWidget`, for a kit's own block drawing its items with the library's widgets;
- `builtinBlocks`, `createKit`, `extendKit`, `defineBlock` and `defineSource`;
- `defineContextSource`, for the app's context as a source of its own;
- `provideKit` and `createRegionBlock`;
- `tokens`, `defineTheme`, `lightTheme`, `darkTheme` and `lightDark`;
- `createLibraryLoader` and `LibraryError`, for a published library;
- `sanitizeHtml`, for a kit's own block to clean HTML as a Text does.

It also exports the types of:

- a theme, a token and token values, a scheme and a scheme preference;
- a definition, its tests, its variants and sizes, its state, and a node's styles and style rules;
- the template a copied widget came from, what a build's template has changed of it, and each side's changes and
  clashes;
- a component's prop, and a problem;
- a block, its slots and events, the handle a block that asks for it is given, and a region's options;
- a kit, its sources, its readers and fetch, its icon sets, its guard and track, and how it asks for a picture's other
  sizes (`srcsetFor`);
- a widget's fetch, and a failure its track hears;
- a placeholder an editor stands in for a node that drew nothing, and a use of a retired block;
- the options an embed's kit gives it, and a search's query;
- the options the custom elements are defined with;
- a value a node can read and its type, and a reader of values by path;
- what a mapped definition is, what a value saying its features is, and the options fetching an answer takes;
- a layout: its sections, slots, fills, screens and breakpoints, its variants and their overrides, its placements and
  its problems;
- what's admitted and its options, and Update to the kit's drafts, changes and options;
- a library, its index, its publication and its loader, the cache it keeps its index in, the widget loader a kit draws
  through, and what picking one passes over;
- a kit with extensions, an extension that failed, and the options adding them.

**`./editing`** exports, by what they're for:

- **A tree:** `findNode`, `parentOf`, `pathTo` and `walk`; `clone` for a copy to edit; `slug` and `freeId` for a new
  node's id.
- **Values and actions:** `parsePath` and `readPath` for values, and `parseAction` for a tap's action.
- **Tests and checks:** `CONDITION_OPS` for tests, and `validateDefinition` and `hasErrors` for every problem in a
  definition.
- **Scope:** `valuesInScope` for what a node can read, and `contextValues` for what a layout's rules can: the kit's
  context sources.
- **Matching:** `matchDefinition` for the widget a piece of data draws, and `shadowedWidgets` for the widgets an earlier
  one always takes the data of.
- **Fetching:** `fetchSpecUrl` and `fetchAnswer`, for the URL a widget's fetch asks and what it answers.
- **Sizes and slots:** `SIZES` and `widthToSize` for a variant's sizes; `slotNames`, `slotAccepts` and `slotHasRoom` for
  a block's slots.
- **Components:** `isComponent` for a widget that's a component, and `slotName` for a Slot's name, as a use's children
  are drawn by it. `withComponents` for a kit drawing a library's components.
- **States:** `STATES`, `STATE_LABELS` and `STATE_PROPERTIES`, for a node's hover, pressed and focus.
- **Extensions:** `withExtensions` for a kit with a library's extensions' blocks, each that fails left out with why;
  `withModules` and `importModule` for a dev server's module added as it is; `showExtensionStyles` for only the open
  library's extensions' styles on the page.
- **Layouts:** `sectionsOf`, `allSlots`, `placeItems`, `drawnByFill`, `suitsVariant`, `variantRule`, `atBreakpoint` and
  `useItemReader`, for which items a layout places where. `shadowedLayouts`, `resolveLayout` and `validateLayout`, for
  which layouts are never picked, a layout's variant over it, and every problem in one.
- **Manifests and builds:** `kitManifest` and `kitStamp`, for a kit as JSON and its hash. `manifestKit`,
  `manifestIssues` and `buildIssues`, for what a build couldn't draw (a widget or a layout). `namesForBuilds`, for a
  release every build out there reads.
- **Tokens and themes:** `kitTokens`, `STABLE_TOKENS` and `tokenVars`, for Curlytail's tokens, a kit's own, and those a
  block of a library's own can rely on. `withVars` for a library's look over a kit's themes. `resolveScheme` and
  `themeForScheme` for the theme a widget draws in a scheme.
- **Libraries:** `createLibrary`, `loadLibrary` and `createPublication`, for a library and the files that publish it.
  `admit` and `admitLayout`, for a widget or a layout brought in from outside.
- **Update to the kit:** `updateToKit` and `describeChange`; `retiredUses`, each use of a block the kit has retired, with
  what replaces it.
- **Template copies:** `copyFromTemplate`, a template widget or layout copied knowing where it came from;
  `templateUpdate`, what a build's template has changed of a copy and whether it's been edited; `fingerprint`,
  `withoutTemplate` and `keepingTemplate`. `compareWithTemplate` and `mergeWithTemplate`, an edited copy and its changed
  template widget compared and merged, each clash picked, and `compareLayoutWithTemplate` and `mergeLayoutWithTemplate`
  the same for a layout; `rebaseOnTemplate`, the template's now made the base.
- **The template's look:** `kitLook`, what a library that sets nothing looks like; `lookOrigin`, the template's look as
  a library takes it; `lookUpdates`, each token the template has changed since; `isTokenClash`, one the library set to
  something else; `updateLook`, the library's values once it's taken the template's.
- **Icons:** `iconNames`, every name one of Curlytail's icon sets draws.
- **Formats:** `FORMATS`, the version of a widget and a layout read and written, and the features known. `withRequires`,
  a widget or a layout saying the features it uses. `upgradeDefinition`, a widget brought up through the format's steps
  with no kit. `readDefinition`, a widget brought up as this Curlytail and its kit read it.

**`./definitions`** imports in Node with no Vue installed. It's for what a release records:

- `matchDefinition`, the widget a piece of data is for, and `isComponent`;
- `upgradeDefinition` and `upgradeLayout`, a widget or a layout brought up to the version this Curlytail reads;
- `buildIssues`, what each build out there couldn't draw of a release;
- `FORMATS` and `withRequires`;
- `hashText`, the short hash a published file is named by;
- `keepingTemplate`, a copy of a template widget kept a copy when a release or a version is put back.

**`./layout`** is kept out of the main entry, so an app without layouts never downloads it:

- `<Layout>`, a layout's items drawn on a grid;
- `SCREENS`, the phone, tablet and desktop a layout's spans are set for;
- `pickLayout`, the layout a page gets;
- `useContextReader`, the app's context its rules read.

**`./icon`.** Only an app importing it loads `@munsonlabs/sigil`.

- `iconBlock` and `iconButtonBlock`.
- `withIcons`, for a library's icon set over a kit's.
- `WIDGET_ICONS`, the sigil library a kit registers its own icons in.
- For an editor: `ICON_SETS` (the pinned sets a library can take its icons from), `iconLibraryFor` (the sigil library a
  kit's icons draw from) and `cleanSvg` (an SVG cleaned before it's kept).

**`./extensions`** has nothing of Vue, for a server or a script as well as a page.

- `extensionsOf`, `isExtension` and `isExtensionAddress`, for where one is.
- `isModuleAddress`, for a dev server's module, a dev link.
- `extensionName` and `isExtensionId`, for what a kept copy is called.
- `manifestOf` and `extensionFileType`, for its folder.
- `extensionBundle` and `bundleProblem`, for a build's files as a bundle and what's wrong with one.
- `unzipExtension` and `zipExtension`, for uploading.
- `MOST_EXTENSIONS`, `MAX_EXTENSION_BYTES` and `MOST_EXTENSION_FILES`, its limits.
- The types of a bundle, its files and manifest, and what finding one answers.

**`./video`.** Only an app drawing videos loads `@munsonlabs/video-player`, and then only the first time one draws.

**`./embeds`.**

- `createIframeBlock({ heightEvent })`: a page, at the height it asks for.
- `createHtmlBlock({ allowScripts, loadScript })`: inline HTML, cleaned.
- `createTweetBlock({ embed })`: a post on X, drawn by the app's embed.

**`./forms`.** `searchBlock` emits `search` as a block event.

**`./starter`.** The components are of Curlytail's own blocks and tokens, reading no app's sources: a media card, a meta
row, chips, a date tile and a band.

**`./element`.** `defineWidgetElement` makes `<curlytail-widget>`, one widget, named or the one its data matches.
`defineLayoutElement` makes `<curlytail-layout>`, items laid out by one of the library's layouts. Each draws in an open
shadow root, with the stylesheet given and the page's inherited styles reset. Each tells the page of actions
(`curlytail-action`, cancelable) and of what the track hears (`curlytail-track`).

**`./style.css`** holds the optional blocks' CSS too. Every app imports it once, and it's the custom elements'
`stylesheet`.

**`./shared`.**

- `SHARED_MODULES`, the modules it shares.
- `SHARED_KEY`, where on the page they're found.
- `shareModules(optional)`, which puts the page's own copy of each there, so there's one of each where they meet.
- `OPTIONAL_MODULES`, the icon and video entries. Each draws with an optional peer, so it's shared only once the page
  has loaded it, or where `optional` says how to load it (a studio, which has the peers). Nothing else ever loads it,
  so an app's bundler never looks for a peer the app hasn't got.

The main entry is kept small. `test/entries.spec.ts` pins its names, so adding one fails until it's meant. It also
checks that no name is in it and another entry. What a reader downloads of each entry a reader's page loads, and of the
stylesheet, has a budget (`buildtools/checks/size.ts`), set a little over what it weighs. What nothing outside core uses
(`kitTokenDefaults`…) isn't exported at all.

The docs' API reference, on the `docs` branch, lists every name `.` and `./editing` export, a line each.
`npm run check:api`, in its `apps/docs`, fails until a name added to either is there too.

`test/shared.spec.ts` reads the entries from `package.json`. One added and not in `SHARED_MODULES` fails until it's
shared.
