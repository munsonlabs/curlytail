<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/inspector.svg" width="176" height="176" alt="Curlytail Inspector">

# @curlytail/inspector

</div>

Visual editing for Curlytail widgets, a module of the studio: Layers, Insert, Design and editing on the canvas.

In the docs: [Editing on the canvas](https://curlytail-docs.pages.dev/studio-package/the-studio/editing-on-the-canvas).

| Entry      | What it is                                                                                              |
| ---------- | ------------------------------------------------------------------------------------------------------- |
| `./studio` | The module (`defineModule`): the plugin for the open library, with its field hints; and `visualEditing` |
| `.`        | `visualEditing({ fieldHints })`, the plugin for `<CurlytailEditor>`, and the model, with no Vue         |

Left out, the studio is a JSON editor with its Props card. `./studio` reads the open library's field hints from
`inspector.fieldHints` in its app's studio entry.

## Changing it

- **Every edit is pure.** It's given a definition and returns a new one, never changing what it was given. A part
  hands it to the studio's `apply`, so undo and the JSON follow. One that can't be made returns the same object.
- **In a variant**, an edit lands in its `overrides`, as core draws a variant: props, bindings, styles and those bound
  to data, states, `styleWhen`, and a node hidden or reordered. A value taken away is a `null` over the base's.
- Structure is the base's, the same in every variant, so a move to another parent, a new block, and a change to a
  node's action or rule are refused there.
- **One rule for dragging.** Anything dragged lands by `itemPosition` and drops by `dropItem`, on the list and the
  canvas alike.
- **Design** replaces the studio's Props (`replaces: 'props'`); its sections are [`src/design`](src/design/README.md)'s.
- The canvas's right-click menu asks the AI only when a plugin provides `ai`.
- Its `tour` (`tour.ts`) adds four steps to the studio's, shown on a node of the open widget.
