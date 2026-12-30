# editor/src/state

The state every part and plugin reads.

| File               | What it is                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------ |
| `createEditor.ts`  | `createEditor(props, { emit, panels })`, the state, with `provideEditor` and `useEditor`   |
| `useIssues.ts`     | The open widget's issues, `validateDefinition`'s with components                           |
| `useLook.ts`       | The library's look and icon set, `themeScope`, and the kit drawn in them (`lookKit`)       |
| `useModel.ts`      | A `v-model` kept here, so a change shows at once                                           |
| `useWidgetList.ts` | `moveWidget`, `removeWidget`, `addWidget` and `importWidgets`: the list of widgets changed |

**`createEditor.ts`** makes the state from `<CurlytailEditor>`'s props (or the same as options), and tells it back
through `emit` as its `v-model`s. `provideEditor` shares an editor with the parts below, and `useEditor` finds it.

- **Editing.** The open widget is a document of pegboard's (`useEditableDocument`, from `@curlytail/pegboard/json`).
  `apply` takes the next widget, or a function given a copy (`clone`) to change.
- **Across widgets.** `apply(next, { alongside })` rewrites other widgets with the open one, as a block moved from
  another, and one undo puts them all back: pegboard's history keeps them as the step's `aside`.
- **Drawn, not told.** `apply(next, { tell: false })` draws a widget with no undo step and doesn't tell the app, so
  it isn't saved: a plugin flipping a change it hasn't kept to before and after.
- **Guarded.** Each edit a part or plugin makes (`apply`, `edit`, undo, the look, the list, the samples, `select`) asks
  the guards a plugin gave with `guardEdits` first, and isn't made if one refuses.
- **JSON typed.** `edit` takes JSON typed, and applies it whenever it parses and is a widget. When it isn't,
  `json/widgetProblem.ts` says why, in `parseError`. A burst of typing is one undo step. `text` follows the widget,
  except while it's being typed.
- **Widgets passed in.** Widgets the app passes in are taken as they are, with no undo step. The open one stays open,
  and its undo is forgotten only when it's changed. Otherwise the first opens.
- **Picking.** `select` opens another widget, with nothing picked and nothing to undo. `selected` and `selectedNode` are
  worked out from ids, never stored.
- **Variants.** `pinned` is the variant `variant` names, when the open widget has it. While following (`'follow'`),
  it's the first the focused frame draws (`drawnIds`).
- **Samples.** The samples are a `v-model` (`useModel.ts`). How the canvas draws is `canvas/usePreview.ts`'s.
- **Mode.** `mode` is Simple or Full, remembered in this browser. Simple leaves out the panels marked `full` (Data,
  JSON, and a plugin's so marked), and edits the base again.
- **Panels.** The panels are pegboard's docks (`useDocks`), kept in this browser. `shown`, `showPanel` and
  `togglePanel` are theirs. `showInJson` opens the JSON and selects a node's id in it, waiting for its editor to load.

**`useIssues.ts`** puts a warning first when an earlier widget takes all the same data (`shadowedWidgets`), so the open
one is never picked. A webview's parts (`kept`) are left out: its page draws each by name.

**`useModel.ts`.** A change shows at once and is told to the app. What the app passes later replaces it, without being
told back.

**`useWidgetList.ts`.** Removing a widget opens its neighbour. An import puts each in place of the one with its id, and
the rest at the end.
