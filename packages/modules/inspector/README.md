<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/inspector.svg" width="176" height="176" alt="Curlytail Inspector">

# @curlytail/inspector

</div>

Visual editing for Curlytail widgets, a module of the studio. It holds the widget as data, edited by pure functions that
know about variants. It adds the widget's layers, every block to add, the Design panel for what's selected, and editing
on the canvas. Left out, the studio is a JSON editor with its Props card.

## Entries

| Entry      | What it is                                                                         |
| ---------- | ---------------------------------------------------------------------------------- |
| `./studio` | The module (`defineModule`): the plugin for the open library, with its field hints |
| `.`        | `visualEditing({ fieldHints })`, the plugin for `<CurlytailStudio>`, and the model |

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

What it adds:

- **Layers** and **Insert**, panels on the left (`L`, `I`). Layers is as tall as its rows and 14.5rem wide.
  - Layers is every node of the open widget, in pegboard's `LayerTree`. Each row shows its block's name and icon and
    what it shows (a bound path, or its words). A Slot's name sits beside its id (`· default` with none), with the slot
    of its container it's in. The row pointed at has Duplicate and Delete (in a pinned variant, Hide). The + in its head
    adds a block by what's selected. A row can be dragged before, after or into another.
  - Insert is every block to add, in pegboard's `InsertPanel`. It lists the built-ins by kind, and the kit's own in the
    `group`s they name with their `label` and `icon` (else This kit). Then come the library's components, and its other
    widgets as Widget blocks, each drawn inside it. A click adds one by what's selected. One dragged drops on a layer or
    on the canvas, where pegboard's `DropIndicator` shows.
  - Each block is bound as it's added to the data in scope that fits it (a Text the headline).
  - Anything dragged lands by one rule, `itemPosition`, and drops by one, `dropItem`, on the list and the canvas alike.
    Both scroll as a drag nears their edge.

- **Design**, a tab of the right panel (`D`). It floats by what's selected and opens as an element is, in place of the
  studio's Props (`replaces: 'props'`).
  - Its head shows the block and id, with the kit's description as its tooltip and a Slot's name beside it.
  - - adds inside or after it. ⋯ asks the AI, duplicates, wraps, moves, selects its container, copies it as JSON, shows
      it in the JSON, deletes or (in a pinned variant) hides it, or opens Theme or the JSON.
  - The path to it from the root is pegboard's `SelectionPath`; a crumb picked selects it.
  - Its sections:
    - **Content**: each prop fixed or bound to the data in scope. A Slot has a Name, blank for the default; a clash is
      refused with why. A child of a container with named slots (a use of a component, or a Card) has the Slot it's in.
    - **Layout**.
    - **Action**: one of the kit's actions in scope, and what it passes.
    - **Show when**.
    - **Style**: the theme's tokens offered first, and the theme's colours for a colour. A block's own tokens get rows of
      their own, and any value can be bound to data. Its Hover, Pressed and Focus are edited as states, and drawn on the
      canvas as they're edited.
    - **Style when** (`styleWhen`): each rule's condition is an `IfField`.
  - With nothing selected, it shows the widget's settings (its `state`).

- **On the canvas**, with Select (the studio's own, `V`). Try (`H`) leaves a click to the widget.
  - A click picks an element and opens Design. A node inside a component or a Widget block picks its use.
  - The element pointed at is outlined.
  - Any element drags, with a line or a box showing where it lands.
  - A right-click (a finger held, on a phone) opens what can be done with it. That's ask the AI (only when a plugin
    provides `ai`), duplicate, wrap in a Stack, move, select its container, copy as JSON, show in the JSON, and delete or
    hide in a variant.
  - ⌘D, ⌘↑ ⌘↓, ⌫ or Delete, and Escape act on it, and the `?` list names each.
  - ⌘K lists every element to select, and every block to add by what's selected.

Every edit is given a definition and returns a new one, never changing what it was given. A part hands it to the
studio's `apply`, and undo follows. An edit that can't be made returns the definition it was given, the same object.

**In a variant** (its id given), an edit lands in its `overrides`, as core draws a variant. That covers a prop or a
binding changed, its styles and those bound to data, its states and its Style when, and a node hidden or reordered
among its siblings. A value taken away is a `null` over the base's. Structure is the base's, the same in every variant.
So a move to another parent, a new block, and a change to a node's action or rule are refused there.

Its `tour` (`tour.ts`) adds four steps to the studio's, shown on a node of the open widget: click anything to edit it,
drag to move, Layers, and Select or Try.
