<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/editor.svg" width="176" height="176" alt="Curlytail Editor">

# @curlytail/editor

</div>

The editor for Curlytail widgets, as a component: the canvas, a block's props, the widget as JSON, what's wrong with
it, and undo.

## Entries

| Entry    | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`      | `<CurlytailStudio>`, the studio as one component; `definePlugin`, `lazy` and `useStudio` for a plugin; `<ModuleParts>`, `moduleParts` and `createServices`, what a host draws modules' parts and keeps their services with; `NewWidgetModal`, a new widget or component made (`create`); `IfField`, `MatchFields` (with `rulesOf` and `matchOf`, a match to its rules and back, and `describeTest`, a test in words), `ContextPopover`, `IconPicker`, `IconSetSelect`, `ImagePicker`, `ThemeTokens` and `SCHEMES`, the parts another editor draws again; `EDITOR_MODES` and `editorModeItem`, Simple or Full as another editor offers it; the page frame a studio's pages and a module's share (`AppPage`, `AppMark`, `CurlytailPaw`, `DraftCard`, `EditorSkeleton`, `LoadError`, `PhonePreview`, `providePageActions`, `libraryKit`, `readLibraryLook`, `sampleFor`, `svgMark` and the template's `templateOf`, `missingFromTemplate`, `withTemplate` and `startLibrary`); `useDrafts`, `useLayouts`, `useLibraryTheme` and `useLibraryIcons`, a library's parts kept in step with the server; `createStudio`, a studio's state with no page, to test a plugin against; and the types of a studio, its props, a plugin, a panel, an editor's mode, an edit, a library's look, an app's template and a client to sync with |
| `./host` | `defineModule`, a module's studio part; `provideHost` and `useHost`, the host's context for its pages and parts; `madeOnce`; and the types of a module and of the host (`Host`, what `createHost` in `@curlytail/studio` makes). Nothing of the editor, for a module's services                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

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

The widgets are the app's: it loads them, saves them as they change, and publishes; the studio keeps undo and the JSON
in step, and hands back each change. So are the samples, the library's look and its icon set, each a `v-model`, and
who's reading (`context`). The app's own go at the start of the widget's bar (`leading`) and the end of the toolbar
(`actions`), each told when the bars have folded (`compact`). `tour` (on unless `false`) starts the guided tour on a
first visit, once the person is idle, and never un-picks what they picked. `selected-node` picks a node of the widget it opens on, when it has it (a link to
something to change). `kept` names the widgets a page around them draws by name (`{ <widget>: <its part> }`, a webview's): the
widget's menu says so in place of Delete, so they stay under their ids.

Every part reads the one state and changes the widget only through `apply`, or the JSON through `edit`. The canvas
draws the open widget in one frame, on the sample picked of those its match takes, at the width picked, or dragged to from the frame's edge (a pinned variant's, where its
rules hold), light, dark or the page's, zoomed about the pointer; or a frame for every sample it takes, or the sample it's on bent into edge cases, or at each
width, or light and dark. Who's reading is the app's `context`, its values set in a popover to see what that reader gets; in Try, a tap does
what it would for a reader, its guard asked first, and what the widget asks of the app is logged instead of run, the app's own
track never hearing it. In Select, a click picks the node of its `data-node-id` and runs no action, the Props card floating beside the picked block (opened as it's picked, with no button of its own) sets its props, and
the JSON panel applies each widget typed into it. Undo and redo follow both; the widgets it was given are never
changed. What's wrong with the open widget is listed under the JSON and counted in the toolbar, each issue picking
its node (and, under the JSON, showing it there). The list the widget's name opens opens another, and its foot's ⋯ moves it earlier or later in the order they're
tried, or deletes it (undone from the toast that says so); and makes a **new** widget or component (blank, or a copy
with a new id for every node), under an id from its name no widget has, at the version written; **imports** a widget
or a list of them as JSON, pasted or a file, each through `admit` and its problems shown before it's added (one with
an id there replacing it); and **exports** the open widget or every one as JSON to copy or download, as Import takes
it back. `NewWidgetModal` is the first of those for a page outside the studio (a library's overview): it emits `create`
with the widget made.

Its parts are drawn with [`@curlytail/pegboard`](../pegboard), on its tokens, light and dark: the app imports
`@curlytail/pegboard/style.css` once and wraps the page in its `BaseApp`. Laid out as pegboard's editor recipe is: the
canvas fills the studio, each frame a `CanvasFrame` and a `SelectionFrame` round the picked block, with floating
`EditorPill`s round it: the widget top left, its width and light or dark in the middle, Simple or Full, undo, the issues, the page's
theme and ⋯ top right, and along the bottom Select or Try, the actions, the frames, the sample, who's reading, a button
a panel and the zoom. The bars fold a step at a time as the window narrows (`compact`, `bottomCompact`; `src/shell/`
says what each step folds), never onto a second row. The panels are in
[`@curlytail/pegboard/docks`](../pegboard/src/features/docks): docked down the side, each under a head that drags it to
the other side, among another's tabs or floating by the picked block, resized at their inner edge, opened from
their button or key (`T`, `G`, `U`, `J`) and remembered in the browser, laid out by pegboard's `DockLayout`: a side
grows out of the button of the panel opened on it, and shrinks back into it (a fade for a reader who'd rather less
motion), and a panel dragged is its icon and label. The canvas is always the whole window under them, its dots the only ones and the
whole of it panning; the frames are centred, fitted and wrapped in what the docked panels leave, and the bottom bar is
centred on the window. With under 520px left beside them, the panels are over the canvas and leave it all; on a phone
they come up one at a time in a sheet.

## Plugins

A plugin, made with `definePlugin` (which warns in development of a part the studio doesn't read), is
`{ name, panels, bottomBar, top, toolbarStart, toolbar, overlays, themeTools, widgetMenu, commands, shortcuts, tour, setup, provides }`:
its `panels` docked beside the studio's own (`{ id, label, icon, side, group?, key?, open?, fit?, float?, full?, replaces?, button?, component }`, one `full` only in Full,
those naming a group its tabs, one with `open` open from the start, one that `replaces` a panel's id taking its place, as the
inspector's Design does Props, and one with `button: false` having no button or key); components for the bottom bar's start, beside the
middle of the top, the toolbar (after undo, and last), over everything and the Theme tab, each a component or
`{ component, props, show, menu }` (props an object or a function of the studio, drawn only while `show(studio)`, and
`menu(studio)` the ⋯ item it folds into); `widgetMenu(studio)` for the widget's ⋯, `commands(studio)` for groups in
⌘K, `shortcuts` for groups in the `?` sheet, `tour(studio)` for steps in the guided tour (`{ target, title, body,
enter? }`, `enter()` setting up what it shows, and what the person had picked picked again once the tour ends); `setup(studio)` to start it; and `provides`, services another plugin
reaches with `studio.service(name)`, nothing when no plugin gives it. The tour starts on a first visit, once nothing's been
pressed or typed for a moment and focus is in no field, unless the studio's `tour` is off; and from ⋯ or ⌘K whenever.

## What plugins rely on

Everything a plugin, or a part drawn in the studio, may lean on, in one place (`useStudio()`); anything else may
change.

| Reads                                                                                                 | Writes                                                                                             |
| ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `selected`, `selectedId`, `widgets`, `kit`, `props` (the studio's: `samples`…)                        | `apply(edit)`: the open widget, with undo and the JSON following; `select(id)`                     |
| `node` (the node picked), `selectedNode`, `hovered`, `pointer`, `canvas` (its element)                | `node`, `pointer` (`'select'` or `'try'`)                                                          |
| `mode` (`'simple'` or `'full'`), `simple`                                                             | `mode`                                                                                             |
| `variant`, `following`, `drawnIds` (what the focused frame draws), `pinned` (the variant edits go to) | `variant` (`'auto'`, `'follow'`, `'base'` or a variant's id)                                       |
| `theme`, `themes` (the kit's themes the canvas can draw with, none a light one's dark partner)        | `theme` (a theme's id; its first when none)                                                        |
| `issues`, `shadowed`, `text`, `parseError`                                                            | `edit(text)`: JSON typed, applied when it's a widget                                               |
| `valuesAt(kit, widget, node)` (what a node can read, a tried fetch's answer too)                      | `setTried(widget, fetch, paths)`                                                                   |
| `shown(id)` (whether a panel's showing), `notify(title)`                                              | `showPanel(id)`, `togglePanel(id)`, `showInJson(id)`                                               |
| `changed` (ids marked in the widget menu), `published` (none marked while it's false)                 | `changed`, `published`, `setWidgets(list)`, `setSamples(list)`, `moveWidget(by)`, `removeWidget()` |

When a widget draws is its rules, from the bottom bar: each a path in the samples, a test its type allows and a value,
with how many of the samples they take; the bottom bar's button says them as a sentence (“Data whose type is video”). A node's `if`, and a variant's rule on the data, is one such rule or any of several
over what it can read, in the Props card and the Variant popover. `IfField` and `MatchFields` are the same for another editor.

A widget's variants are the bottom bar's Variant popover's (Full's), tried in order (the first whose rules hold draws, one with none only
while pinned): added, named, moved, removed, each a size, a width and a rule on the data, under the choice of what's drawn
and, while one's pinned, what it hides, each shown again from there (⌘K's Variants and rules opens it). Pinning one there draws it at a width where it applies and sends the Props card's edits to its overrides, said in an amber hint with
Back to base; Follow sends them to whichever the rules draw at the focused frame's width, and with neither a hint says
which draws there, each frame's tag saying the variant it draws; the frames can draw each variant side by side.

A component's props (name, description, type, options, default, example, required; renaming one renames what reads it,
and Delete saying how many uses set it), drawn on its own with each one's example, and what uses it are
in the bottom bar while it's open. A widget's own data from URLs is the Data tab's: each fetch's URL typed or bound,
how often it's asked again and its reader, what's wrong with it, and tried live with its answer listed, then offered in every picker that binds.

The library's look is the Theme tab's: its tokens for every widget (`v-model:vars`), or one widget's own `vars` over
them, a colour light and dark apart, a font offered the library's own families first (a plugin's `fonts` service); its
icon set is the Icons tab's: a pinned set, the kit's own or an address, the library's own SVGs (cleaned before they're
kept) and names mapped. An icon's name is picked from the library's own and those its widgets draw, and an image from
the library's own through a plugin's `images` service.

Names shared between packages: the panel ids `props`, `theme`, `icons`, `data` and `json`; the services `fonts`
(`families()`) and `images` (`images()`, `read()`, `add(files)`, `remove(file)`); `data-panel-button`, each panel's button; `data-tour`, what the tour points at; `data-node-id`, the node of the widget being edited,
which the canvas picks by; `data-frame-focused` and `data-frame-variant`, the frame being edited and the variant each
draws.

## The page frame

What every page of a studio is drawn in, a module's too, so a module's page looks like the studio's own
([`src/page/`](src/page)): `AppPage`, a page's crumbs, title and description at the width every page has (centred when
it's `centred`), its `actions` in the header's place for them (`providePageActions`); `AppMark`, the studio's mark or
Curlytail's (`CurlytailPaw`), and `svgMark`, a pasted one cleaned; `DraftCard`, a widget drawn small as a card
(pegboard's `PreviewCard`) in the library's look (`libraryKit`) on the first sample it takes, its status and the page's
actions at its foot; `EditorSkeleton` and `LoadError`, an editor opening and a library that couldn't be; `PhonePreview`,
an app's page on a phone; and an app's template brought up and added to a library. A save that failed is pegboard's
`SaveProblem`, with Try again.

## Keeping a library in step

`useDrafts`, `useLayouts`, `useLibraryTheme` and `useLibraryIcons` ([`src/sync/`](src/sync)) each keep one of a
library's parts in step with the server through its client: loaded once, saved a moment after each change, a change
still waiting saved as the page is left, and a failed save or someone else's first (a 409) said for `SaveProblem`,
the copy being edited kept.

## Modules

A module adds to a studio with `defineModule` (`./host`, [`src/host/`](src/host)): its pages, a settings section, its
parts at the studio's places, what its server answers as data, services (`provides(host)`), `setup(host)` once every
module's services are made, and a plugin for the editor while a library is open; a key the studio doesn't read throws.
Each component is `() => import(…)`, loaded only as it's drawn. Its pages and parts reach the studio with `useHost()`,
another module through `service(name)` (or nothing) and `servicesWith(name)`; `<ModuleParts place>` draws every
module's part at a place with the place's props. What the person signed in may do is the host's `access`: by the route
a control calls (`canCall(route, library)`, `whyNotCall(route, library)`, the least role read from the server's routes
and each module's `routes`), else by a role (`can`, `whyNot`), so a part turns off, saying who can, what the server
would refuse them.
