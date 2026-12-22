<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/editor.svg" width="176" height="176" alt="Curlytail Editor">

# @curlytail/editor

</div>

The editor for Curlytail widgets, as a component: the canvas, a block's props, the widget as JSON, what's wrong with
it, and undo.

It's published inside [`@curlytail/studio`](../studio): its `.` is `@curlytail/studio/editor`, and its `./host` is
`@curlytail/studio/module`.

## Entries

| Entry    | What it is                                                                              |
| -------- | --------------------------------------------------------------------------------------- |
| `.`      | `<CurlytailStudio>`, the studio as one component, and what plugins, pages and hosts use |
| `./host` | `defineModule`, `provideHost`, `useHost` and `madeOnce`: a module's side of a studio    |

**`.`** exports:

- `<CurlytailStudio>`, the studio as one component.
- `definePlugin`, `lazy` and `useStudio`, for a plugin.
- `<ModuleParts>`, `moduleParts` and `createServices`, which a host draws modules' parts and keeps their services with.
- `NewWidgetModal`, which makes a new widget or component and emits it (`create`).
- The parts another editor draws again: `IfField`, `MatchFields`, `ContextPopover`, `IconPicker`, `IconSetSelect`,
  `ImagePicker`, `ThemeTokens` and `SCHEMES`. With them come `rulesOf` and `matchOf`, which turn a match into its
  rules and back, and `describeTest`, which says a test in words.
- `EDITOR_MODES` and `editorModeItem`, Simple or Full as another editor offers it.
- The page frame a studio's pages and a module's share: `AppPage`, `AppMark`, `CurlytailPaw`, `DraftCard`,
  `LayoutSketch`, `EditorSkeleton`, `LoadError`, `PhonePreview`, `providePageActions`, `libraryKit`, `readLibraryLook`,
  `sampleFor` and `svgMark`. With them come the template's `templateOf`, `missingFromTemplate`, `withTemplate`,
  `startLibrary`, `templateUpdates`, `templateStatus` and `changedTemplate`, and `TemplateReview`, an edited copy
  reviewed against its changed template widget or layout.
- `useDrafts`, `useLayouts`, `useLibraryTheme` and `useLibraryIcons`, which keep a library's parts in step with the
  server.
- `createStudio`, a studio's state with no page, to test a plugin against.
- The types of a studio, its props, a plugin, a panel, an editor's mode, an edit, a library's look, an app's template
  and a client to sync with.

**`./host`** holds `defineModule`, a module's studio part, and `provideHost` and `useHost`, the host's context for its
pages and parts. It holds `madeOnce` too, and the types of a module and of the host (`Host`, what `createHost` in
`@curlytail/studio` makes). It has nothing of the editor in it, so a module's services can import it alone.

```vue
<CurlytailStudio
  v-model:widgets="widgets"
  v-model:vars="vars"
  v-model:icons="icons"
  v-model:selected-id="selectedId"
  v-model:samples="samples"
  :kit="kit"
  :context="context"
  :plugins="[layers(), aiPrompt({ generate })]"
>
  <template #leading="{ compact }"><AppMark :compact /></template>
  <template #actions="{ compact }"><PublishButton :compact /></template>
</CurlytailStudio>
```

The widgets are the app's. The app loads them, saves them as they change, and publishes them. The studio keeps undo and
the JSON in step, and hands back each change. The samples, the library's look and its icon set are the app's too, each
a `v-model`, and so is who's reading (`context`).

- **Slots.** The app's own parts go at the start of the widget's bar (`leading`) and the end of the toolbar
  (`actions`). Each is told when the bars have folded (`compact`).
- **`tour`** (on unless `false`) starts the guided tour on a first visit, once the person is idle. It never un-picks
  what they picked.
- **`selected-node`** picks a node of the widget it opens on, when it has it, as a link to something to change does.
- **`mode`** (`'simple'` or `'full'`) opens it in that mode, as a page holding it alone picks. Without it, it opens in
  the mode last picked in this browser.
- **`kept`** names the widgets a page around them draws by name (`{ <widget>: <its part> }`, as a webview's does). The
  widget's menu says so in place of Delete, so they stay under their ids.

**One state.** Every part reads the one state. It changes the widget only through `apply`, or the JSON through
`edit`. Undo and redo follow both, and the widgets the studio was given are never changed.

## The editor

What a person sees and does in it: in the docs,
[The widget editor](https://curlytail-docs.pages.dev/studio-package/the-studio/widget-editor). What its code holds to:

- **Try** asks a tap's guard first. What the widget asks of the app is logged instead of run, and the app's own track
  never hears it. **Select** picks the node of a click's `data-node-id` and runs no action.
- **Issues** are listed under the JSON and counted in the toolbar. Picking one picks its node.
- A **new** widget's id comes from its name, one no widget has, and it's at the version written; a copy has a new id for
  every node. An **import** goes through `admit`, its problems shown before it's added, and replaces a widget of its id.
  `NewWidgetModal` is New for a page outside the studio (a library's overview).
- **How it's drawn.** Its parts are [`@curlytail/pegboard`](../pegboard)'s, on its tokens, light and dark. The app
  imports `@curlytail/pegboard/style.css` once and wraps the page in its `BaseApp`. Each frame is a `CanvasFrame`, with
  a `SelectionFrame` round the picked block and floating `EditorPill`s round the canvas.
- The bars fold a step at a time as the window narrows (`compact`, `bottomCompact`), never onto a second row.
  [`src/shell/`](src/shell) says what each step folds.

**The panels** are in [`@curlytail/pegboard/docks`](../pegboard/src/features/docks), laid out by pegboard's
`DockLayout`.

- Each is resized at its inner edge, and where each is is remembered in the browser.
- A side grows out of the button of the panel opened on it, and shrinks back into it. It fades instead for a reader
  who'd rather less motion.
- The canvas is always the whole window under them. Its dots are the only ones, and the whole of it pans. The frames
  are centred, fitted and wrapped in what the docked panels leave, and the bottom bar is centred on the window.
- With under 520px left beside them, the panels go over the canvas and leave it all. On a phone they come up one at a
  time in a sheet.

## Plugins

A plugin is made with `definePlugin`, which warns in development of a part the studio doesn't read. It's
`{ name, panels, bottomBar, top, toolbarStart, toolbar, overlays, themeTools, widgetMenu, commands, shortcuts, tour, setup, provides }`.

**`panels`** are docked beside the studio's own, each
`{ id, label, icon, side, group?, key?, open?, fit?, float?, full?, replaces?, button?, component }`.

- One that's `full` shows only in Full.
- Those naming a `group` are its tabs.
- One with `open` is open from the start.
- One that `replaces` a panel's id takes its place, as the inspector's Design does Props.
- One with `button: false` has no button or key.

**Parts in the bars.** `bottomBar` is drawn at the bottom bar's start, and `top` beside the middle of the top.
`toolbarStart` comes after undo in the toolbar, and `toolbar` last. `overlays` go over everything, and `themeTools` in
the Theme tab. Each is a component or `{ component, props, show, menu }`:

- `props` is an object, or a function of the studio;
- it's drawn only while `show(studio)` holds;
- `menu(studio)` is the ⋯ item it folds into.

**The rest.**

- `widgetMenu(studio)` adds to the widget's ⋯.
- `commands(studio)` adds groups to ⌘K, and `shortcuts` adds groups to the `?` sheet.
- `tour(studio)` adds steps to the guided tour, each `{ target, title, body, enter? }`. `enter()` sets up what the step
  shows, and what the person had picked is picked again once the tour ends.
- `setup(studio)` starts the plugin.
- `provides` is services another plugin reaches with `studio.service(name)`, which is nothing when no plugin gives it.

The tour starts on a first visit, once nothing's been pressed or typed for a moment and focus is in no field, unless
the studio's `tour` is off. It starts from ⋯ or ⌘K whenever.

## What plugins rely on

Everything a plugin, or a part drawn in the studio, may lean on, in one place (`useStudio()`). Anything else may
change.

| Reads                                                                                  | Writes                                                                                             |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `selected`, `selectedId`, `widgets`, `kit`, `props` (the studio's: `samples`…)         | `apply(edit)`: the open widget, with undo and the JSON following; `select(id)`                     |
| `node` (the node picked), `selectedNode`, `hovered`, `pointer`, `canvas` (its element) | `node`, `pointer` (`'select'` or `'try'`)                                                          |
| `mode` (`'simple'` or `'full'`), `simple`                                              | `mode`                                                                                             |
| `variant`, `following`, `drawnIds`, `pinned`                                           | `variant` (`'auto'`, `'follow'`, `'base'` or a variant's id)                                       |
| `theme`, `themes` (the kit's themes the canvas can draw with)                          | `theme` (a theme's id; its first when none)                                                        |
| `issues`, `shadowed`, `text`, `parseError`                                             | `edit(text)`: JSON typed, applied when it's a widget                                               |
| `valuesAt(kit, widget, node)` (what a node can read, a tried fetch's answer too)       | `setTried(widget, fetch, paths)`                                                                   |
| `shown(id)` (whether a panel's showing), `notify(title)`                               | `showPanel(id)`, `togglePanel(id)`, `showInJson(id)`                                               |
| `changed` (ids marked in the widget menu), `published`                                 | `changed`, `published`, `setWidgets(list)`, `setSamples(list)`, `moveWidget(by)`, `removeWidget()` |

- `drawnIds` is what the focused frame draws, and `pinned` is the variant edits go to.
- `themes` leaves out a light theme's dark partner.
- No widget is marked `changed` while `published` is false.

**The bottom bar's rules.** A node's `if`, and a variant's rule on the data, is one rule or any of several, over what
it can read, set in the Props card and the Variant popover. `IfField` and `MatchFields` are the same fields for another
editor.

**Variants.** While one's pinned, the popover lists what it hides, each to show again. Pinning one draws it at a width
where it applies; with neither pinned nor Follow, a hint says which draws at the focused frame. Each frame's tag says
the variant it draws.

**A component's props.** Delete says how many uses set the prop.

**The library's look** is the Theme tab's: its tokens for every widget (`v-model:vars`), or one widget's own `vars`
over them. A font offers the library's own families first (a plugin's `fonts` service). An icon set's own SVGs are
cleaned before they're kept, and an image is picked through a plugin's `images` service.

**Names shared between packages:**

- the panel ids `props`, `theme`, `icons`, `data` and `json`;
- the services `fonts` (`families()`) and `images` (`images()`, `read()`, `add(files)`, `remove(file)`);
- `data-panel-button`, each panel's button, and `data-tour`, what the tour points at;
- `data-node-id`, the node of the widget being edited, which the canvas picks by;
- `data-frame-focused` and `data-frame-variant`, the frame being edited and the variant each draws.

## The page frame

What every page of a studio is drawn in, a module's too, so a module's page looks like the studio's own
([`src/page/`](src/page)):

- `AppPage` is a page's crumbs, title and description, at the width every page has (centred when it's `centred`). Its
  `actions` go in the header's place for them (`providePageActions`).
- `AppMark` is the studio's mark or Curlytail's (`CurlytailPaw`), and `svgMark` a pasted one, cleaned.
- `DraftCard` is a widget drawn small as a card (pegboard's `PreviewCard`). It's in the library's look (`libraryKit`)
  on the first sample it takes, with its status and the page's actions at its foot.
- `EditorSkeleton` is an editor opening, and `LoadError` a library that couldn't be opened.
- `PhonePreview` is an app's page on a phone.
- An app's template can be brought up and added to a library.

A save that failed is pegboard's `SaveProblem`, with Try again.

## Keeping a library in step

`useDrafts`, `useLayouts`, `useLibraryTheme` and `useLibraryIcons` ([`src/sync/`](src/sync)) each keep one of a
library's parts in step with the server through its client. Each is loaded once and saved a moment after each change. A
change still waiting is saved as the page is left. A failed save, or someone else's saved first (a 409), is said for
`SaveProblem`, and the copy being edited is kept.

## Modules

A module adds to a studio with `defineModule` (`./host`, [`src/host/`](src/host)). It can give:

- its pages, a settings section, and its parts at the studio's places;
- what its server answers as data;
- services (`provides(host)`), and `setup(host)`, run once every module's services are made;
- a plugin for the editor while a library is open.

A key the studio doesn't read throws. Each component is `() => import(…)`, loaded only as it's drawn.

Its pages and parts reach the studio with `useHost()`, and another module through `service(name)` (or nothing) and
`servicesWith(name)`. `<ModuleParts place>` draws every module's part at a place, with the place's props.

What the person signed in may do is the host's `access`. A control asks by the route it calls (`canCall(route,
library)`, `whyNotCall(route, library)`). The least role is read from the server's routes and each module's `routes`.
For what isn't one route, it asks by a role (`can`, `whyNot`). So a part turns off, saying who can, exactly where the
server would refuse them.
