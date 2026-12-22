# core/src/render

How a widget is drawn.

| File             | What it does                                                                |
| ---------------- | --------------------------------------------------------------------------- |
| `Widget.vue`     | `<Widget>`: a definition drawn, in its variant, scheme and theme            |
| `WidgetNode.vue` | One node, drawn with the kit's block of its type                            |
| `renderer.ts`    | The widget's renderer: the kit, values read by path, state, taps and events |
| `useWidth.ts`    | A root element's width, measured by a `ResizeObserver`                      |
| `nesting.ts`     | What a Widget block inside a widget draws with                              |
| `fetching.ts`    | `fetchesIn`: a widget's fetches, read under `fetch`                         |
| `fetchAnswer.ts` | The JSON at a URL, through the kit's `fetch` and reader, with no Vue        |
| `trackViews.ts`  | Telling the `track` once the outermost widget is half on screen             |
| `handle.ts`      | `createHandle`: the widget's handle, for a block made with anything         |
| `failures.ts`    | `stoppedDrawing`: a block that throws stops only itself                     |
| `drawn.ts`       | `drewSomething`: whether a node drew anything, for an editor's placeholder  |
| `keyedItems.ts`  | `keyedItems`: a Repeat's or a cell's items keyed by id, else by place       |

## Changing it

- **A widget's look** stacks on its root, the last winning: its `color-scheme`, the kit's own tokens' defaults, the
  theme in its scheme (`themeForScheme`), the definition's `vars`, then the variant's.
- **Its width** is measured as it's drawn and again before it's first painted, so it's first painted in the variant it
  keeps. The root may arrive after it mounts.
- **A source** is set up lazily, the first time a binding reaches it, in the widget's own effect scope, and stops with
  it. A Repeat's children get `item` and `repeat` as locals over its own, so a Repeat in a Repeat reads its own item.
- **A state style** is a class and a custom property (`definitions/states.ts`), so a hover is the browser's, never a
  watched pointer.
- **A tap** reads its action and `arg` through the locals and sources, so a button in a Repeat gets its own item. With
  no `arg` it's called with nothing, never the click event. The kit's `guard` is asked first, the `track` hears it,
  then it runs. The click goes no further, so a Save inside a tappable card only saves. A tapped block that isn't a
  `control` (a card, a picture) is given `role="button"`, a place in the tab order, and Enter and Space.
- **A widget inside a widget** (`nesting.ts`) is handed `<Widget>` itself, as the block importing it would be a cycle.
  One already drawn around it, or deeper than `MAX_DEPTH` (4), draws nothing. Only the outermost is tracked as a view.
- **A block that throws** stops only its own node (`failures.ts`), read from where Vue says the error happened: words in
  development, a `#runtime-N` code in production. The track hears it with `drawing: true`. An error in an action, thrown
  or rejected, or in a watcher stops nothing and is heard with `drawing: false`.
- **`fetchAnswer.ts` has no Vue**, so Node can ask too. One URL with the same headers is shared within two seconds, kept
  per fetch function so two apps' answers never mix. A failure isn't kept, and an answer older is let go.
- **The handle** (`handle.ts`) hands a block made with anything a plain copy, nothing of this page's reactivity in it.
- **A placeholder** is drawn beside a node of the widget's own that failed or drew nothing (`drawn.ts`), never a nested
  widget's. A container's, a Slot's and a component root's nothing is their children's, so none stands one in.
- Given `definitions` and a library loader's kit, a `<Widget>` draws the widget the index picks for its data, loading
  it first. One loaded already that also matches never draws it, so an app needn't know which widgets draw others.
