<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/editor.svg" width="176" height="176" alt="Curlytail Editor">

# @curlytail/editor

</div>

The editor for Curlytail widgets, as a component: the canvas, a block's props, the widget as JSON, its issues, and undo.

It's published inside [`@curlytail/studio`](../studio): its `.` is `@curlytail/studio/editor`, and its `./host` is
`@curlytail/studio/module`. In the docs: [The widget editor](https://curlytail-docs.pages.dev/studio-package/the-studio/widget-editor),
its props and plugins in [Embedding](https://curlytail-docs.pages.dev/studio-package/features/embedding#the-editor-alone),
and every name in [The editor](https://curlytail-docs.pages.dev/studio-package/api/editor).

| Entry    | What it is                                                                                 |
| -------- | ------------------------------------------------------------------------------------------ |
| `.`      | `<CurlytailStudio>`, what plugins, pages and hosts use, and the page frame a module shares |
| `./host` | `defineModule`, `provideHost`, `useHost` and `madeOnce`: a module's side of a studio       |

## Changing it

- **One state.** Every part reads the one state. It changes the widget only through `apply`, or the JSON through
  `edit`. Undo and redo follow both, and the widgets the editor was given are never changed.
- **`./host` holds nothing of the editor,** so a module's services can import it alone.
- **What a plugin may rely on** is `useStudio()`, listed in the docs' Embedding page. Changing one of those names breaks
  every plugin, so it's a change of the studio's API, not a refactor.
- `definePlugin` warns in development of a part the editor doesn't read. `defineModule` throws on a key the studio
  doesn't read. Each component of either is `() => import(…)`, loaded only as it's drawn.
- **Try** asks a tap's guard first, and logs what the widget asks of the app instead of running it, so the app's track
  never hears it. **Select** picks the node of a click's `data-node-id` and runs no action.
- **Its parts are pegboard's,** on its tokens, light and dark. The app imports `@curlytail/pegboard/style.css` once and
  wraps the page in `BaseApp`. Each frame is a `CanvasFrame`, with a `SelectionFrame` round the picked block.
- The bars fold a step at a time as the window narrows (`compact`, `bottomCompact`), never onto a second row.
  [`src/shell/`](src/shell) says what each step folds.
- **The panels** are pegboard's [`docks`](../pegboard/src/features/docks), laid out by `DockLayout`. The canvas is
  always the whole window under them, and its frames are fitted to what the docked panels leave. With under 520px left
  beside them, the panels go over the canvas. On a phone they come up one at a time in a sheet.
- **Keeping a library in step** ([`src/sync/`](src/sync)): each part is loaded once and saved a moment after each
  change. A change still waiting is saved as the page is left. A failed save, or a 409, keeps the copy being edited.
- **Access** is asked by the route a control calls (`canCall`, `whyNotCall`), its least role read from the server's
  routes and each module's, so a part turns off exactly where the server would refuse.

Names shared between packages, which change together:

- the panel ids `props`, `theme`, `icons`, `data` and `json`;
- the services `fonts` (`families()`) and `images` (`images()`, `read()`, `add(files)`, `remove(file)`);
- `data-panel-button`, each panel's button, and `data-tour`, what the tour points at;
- `data-node-id`, the node of the widget being edited, which the canvas picks by;
- `data-frame-focused` and `data-frame-variant`, the frame being edited and the variant each draws.
