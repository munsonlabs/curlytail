<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/inspector.svg" width="176" height="176" alt="Curlytail Inspector">

# @curlytail/inspector

</div>

Visual editing for Curlytail widgets, a module of the studio. It holds the widget as data, edited by pure functions that
know about variants. It adds the widget's layers, every block to add, the Design panel for what's selected, and editing
on the canvas. Left out, the studio is a JSON editor with its Props card.

## Entries

| Entry      | What it is                                                                                              |
| ---------- | ------------------------------------------------------------------------------------------------------- |
| `./studio` | The module (`defineModule`): the plugin for the open library, with its field hints; and `visualEditing` |
| `.`        | `visualEditing({ fieldHints })`, the plugin for `<CurlytailStudio>`, and the model                      |

`./studio` reads the open library's app's field hints from `inspector.fieldHints` in its studio entry.

`.` also exports the model, which has no Vue:

- Nodes added (`addBeside`, `addNode`, `placeFor`), duplicated, wrapped in a Stack and
  deleted.
- Nodes moved (`moveNode`, `moveTo`, `moveBy`, in and out of a container).
- A node put in a slot (`setSlot`), among those of its container's slots that take it (`slotChoices`).
- A component's Slot named (`nameSlot`), a clash said by `slotNameProblem`, and what it's called (`slotCalled`).
- Fields set fixed or bound (`setField`, `bindProp`, `resetField`, `setStyleWhen`, `setHidden`), and what a variant
  draws (`effectiveNode`).
- A drag's landing and drop (`itemPosition`, `dropItem`).
- A new block bound to the data that fits it (`suggestBindings`), with an app's own field names
  (`checkFieldHints`).
- Each block's name, what a node shows, and the blocks to add (`labelFor`, `hintFor`,
  `addableBlocks`).

```ts
import { visualEditing } from '@curlytail/inspector'

const plugins = [visualEditing({ fieldHints: { Repeat: { items: ['stories'] } } })] // <CurlytailStudio :plugins="plugins" … />
```

## What it adds

What each panel and key does is in the docs:
[Editing on the canvas](https://curlytail-docs.pages.dev/studio-package/the-studio/editing-on-the-canvas). How each is built:

- **Layers** (`L`) is pegboard's `LayerTree`, as tall as its rows and 14.5rem wide. A Slot's row has its name beside its
  id (`· default` with none).
- **Insert** (`I`) is pegboard's `InsertPanel`: the built-ins by kind, the kit's own in the `group`s they name with their
  `label` and `icon` (else This kit), the library's components, and its other widgets as Widget blocks. A drop on the
  canvas shows pegboard's `DropIndicator`.
- A block is bound as it's added to the data in scope that fits it (`suggestBindings`, with the app's `fieldHints`).
- Anything dragged lands by one rule, `itemPosition`, and drops by one, `dropItem`, on the list and the canvas alike.
  Both scroll as a drag nears their edge.
- **Design** (`D`) is a tab of the right panel, in place of the studio's Props (`replaces: 'props'`). Its path is
  pegboard's `SelectionPath`, and its sections are [`src/design`](src/design/README.md)'s.
- **On the canvas**, with the studio's Select (`V`), a node inside a component or a Widget block picks its use. Its
  right-click menu asks the AI only when a plugin provides `ai`. The `?` list names its keys.

## Its edits

Every edit is given a definition and returns a new one, never changing what it was given. A part hands it to the
studio's `apply`, and undo follows. An edit that can't be made returns the definition it was given, the same object.

**In a variant** (its id given), an edit lands in its `overrides`, as core draws a variant. That covers a prop or a
binding changed, its styles and those bound to data, its states and its Style when, and a node hidden or reordered
among its siblings. A value taken away is a `null` over the base's. Structure is the base's, the same in every variant.
So a move to another parent, a new block, and a change to a node's action or rule are refused there.

Its `tour` (`tour.ts`) adds four steps to the studio's, shown on a node of the open widget: click anything to edit it,
drag to move, Layers, and Select or Try.
