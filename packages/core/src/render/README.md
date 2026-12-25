# core/src/render

How a widget is drawn.

| File               | What it does                                                                  |
| ------------------ | ----------------------------------------------------------------------------- |
| `Widget.vue`       | `<Widget>`: the three parts below joined up, and the tree drawn               |
| `chosenWidget.ts`  | Which widget it draws: given, or picked by its data, loaded, read and held    |
| `widgetLook.ts`    | How it looks: its scheme, the variant that holds, its theme and CSS variables |
| `widgetReports.ts` | What the outermost tells the app: seen once, and each size it draws at        |
| `WidgetNode.vue`   | One node, drawn with the kit's block of its type                              |
| `renderer.ts`      | The widget's renderer: the kit, values read by path, state, taps and events   |
| `useWidth.ts`      | A root element's width, measured by a `ResizeObserver`                        |
| `nesting.ts`       | What a Widget block inside a widget draws with                                |
| `fetching.ts`      | `fetchesIn`: a widget's fetches, read under `fetch`                           |
| `fetchAnswer.ts`   | The JSON at a URL, through the kit's `fetch` and reader, with no Vue          |
| `handle.ts`        | `createHandle`: the widget's handle, for a block made with anything           |
| `failures.ts`      | `stoppedDrawing`: a block that throws stops only itself                       |
| `drawn.ts`         | `drewSomething`: whether a node drew anything, for an editor's placeholder    |
| `keyedItems.ts`    | `keyedItems`: a Repeat's or a cell's items keyed by id, else by place         |
| `skeleton.ts`      | What a node waiting for a fetch's answer draws: its own shape, nothing seen   |
| `heldWhileSeen.ts` | A refresh's copy of a widget, taken only once the widget is off screen        |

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
- **A refresh** (a library loader's) changes a widget on screen only once it's left the screen or the page is hidden
  (`heldWhileSeen.ts`, from `chosenWidget.ts`), unless the loader draws changes at once (`holdsWhileSeen`). Whether it's on screen is measured
  as the change comes; an observer then says when it leaves.
- **A widget inside a widget** (`nesting.ts`) is handed `<Widget>` itself, as the block importing it would be a cycle.
  One already drawn around it, or deeper than `MAX_DEPTH` (4), draws nothing. Only the outermost is tracked as a view.
- **A block that throws** stops only its own node (`failures.ts`), read from where Vue says the error happened: words in
  development, a `#runtime-N` code in production. The track hears it with `drawing: true`. An error in an action, thrown
  or rejected, or in a watcher stops nothing and is heard with `drawing: false`.
- **A node reading a fetch's answer** (`fetch.<name>.data`, by a binding or its `if`) draws as a skeleton while the
  first answer is out (`skeleton.ts`): shown whatever its `if`, its words blank, a list a few rows, nothing tappable,
  `w-skeleton` on what draws, and so is everything inside it. A node reading only `.loading` is the widget's own.
  `<Widget skeleton>` draws the whole widget so, telling no view. What an answer fills eases in (`w-answered`) over
  `--w-arrive-duration`. A widget's first draw doesn't, as a fade would hold back its first paint.
- **`fetchAnswer.ts` has no Vue**, so Node can ask too. One URL with the same headers is shared within two seconds, kept
  per fetch function so two apps' answers never mix. A failure isn't kept, and an answer older is let go.
- **The handle** (`handle.ts`) hands a block made with anything a plain copy, nothing of this page's reactivity in it.
- **A placeholder** is drawn beside a node of the widget's own that failed or drew nothing (`drawn.ts`), never a nested
  widget's. A container's, a Slot's and a component root's nothing is their children's, so none stands one in.
- Given `definitions` and a library loader's kit, a `<Widget>` draws the widget the index picks for its data, loading
  it first. One loaded already that also matches never draws it, so an app needn't know which widgets draw others.
