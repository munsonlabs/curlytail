<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/inspector.svg" width="176" height="176" alt="Curlytail Inspector">

# @curlytail/inspector

</div>

Visual editing for Curlytail widgets, a module of the studio: the widget as data, edited by pure, variant-aware
functions; its layers, every block to add, the Design panel for what's selected, and editing on the canvas. Left out,
the studio is a JSON editor with its Props card.

## Entries

| Entry      | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `./studio` | The module (`defineModule`): the plugin for the open library, with its app's field hints (`inspector.fieldHints` in its studio entry)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `.`        | `visualEditing({ fieldHints })`, the plugin for `<CurlytailStudio>`; and the model, no Vue: nodes added (`addBeside`, `addNode`, `newNode`, `placeFor`, `insertBlock`), duplicated, wrapped in a Stack, deleted, moved (`moveNode`, `moveTo`, `moveBy`, in and out) and put in a slot (`setSlot`, among those its container's slots that take it, `slotChoices`); a component's Slot named (`nameSlot`, a clash said by `slotNameProblem`) and called by it (`slotCalled`); fields set fixed or bound (`setField`, `bindProp`, `resetField`, `setStyleWhen`, `setHidden`), with what a variant draws (`effectiveNode`); where a block fits (`fitsIn`, `fitsAt`, `slotsFor`); a drag's landing and drop (`itemPosition`, `dropItem`, `dropEffect`); a new block bound to the data that fits it (`suggestBindings`, `withSuggestedBindings`), with an app's own field names (`checkFieldHints`); and each block's name, icon and what a node shows (`labelFor`, `iconFor`, `hintFor`, `addableBlocks`) |

```ts
import { visualEditing } from '@curlytail/inspector'

const plugins = [visualEditing({ fieldHints: { Repeat: { items: ['stories'] } } })] // <CurlytailStudio :plugins="plugins" … />
```

What it adds:

- **Layers** and **Insert**, panels on the left (`L`, `I`), Layers as tall as its rows and 14.5rem wide. Layers is every node of the open
  widget, pegboard's `LayerTree`, each row its block's name and icon and what it shows (a bound path, or its words), a Slot's name
  beside its id (`· default` with none), the slot of its container it's in, and on the row pointed at Duplicate and Delete (in a pinned variant, Hide); + in its
  head adds a block by what's selected; a row is dragged before, after or into another. Insert is every block to add,
  pegboard's `InsertPanel`: the built-ins by kind, the kit's own in the `group`s they name with their `label` and `icon`
  (else This kit), the library's components, and its other widgets as Widget blocks, each drawn inside it; a click adds
  one by what's selected, and one dragged drops on a layer or on the canvas, where pegboard's `DropIndicator` shows.
  Each is bound as it's added to the data in scope that fits it (a Text the headline). Anything dragged lands by one
  rule, `itemPosition`, and drops by one, `dropItem`, on the list and the canvas alike; both scroll as a drag nears
  their edge.

- **Design**, a tab of the right panel (`D`), floating by what's selected and opened as an element is, in the place of
  the studio's Props (`replaces: 'props'`), under one head of its own: its block and id (the kit's description its tooltip; a Slot's name beside it), + to add inside or after it, ⋯ to ask the AI, duplicate, wrap, move, select its container,
  copy it as JSON, show it in the JSON, delete or (in a pinned variant) hide it, or open Theme or the JSON, the path to it from the root (pegboard's `SelectionPath`, a crumb picked to
  select it), and its sections: Content (each prop fixed or bound to the data in scope; a Slot's Name, blank for the default and a
  clash refused with why; for a child of a container with named slots, a use of a component or a Card, the Slot it's in), Layout, Action (one of the
  kit's actions in scope, and what it passes), Show when, Style (the theme's tokens offered first, a colour the
  theme's colours, a block's own tokens rows of their own, any value bound to data, its Hover, Pressed and Focus
  edited as states and drawn on the canvas as they're edited) and Style
  when (`styleWhen`, each rule's condition an `IfField`). With nothing selected, the widget's settings (its `state`).

- **On the canvas**, with Select (the studio's own, `V`; Try, `H`, leaves a click to the widget): a click picks an
  element, a node inside a component or a Widget block picking its use, and opens Design; the element pointed at is outlined; any
  element drags, a line or a box showing where it lands; a right-click (a finger held, on a phone) opens what can be
  done with it (ask the AI, only when a plugin provides `ai`; duplicate, wrap in a Stack, move, select its container,
  copy as JSON, show in the JSON, delete or hide in a variant); and ⌘D, ⌘↑ ⌘↓, Delete and Escape act on it. ⌘K lists
  every element to select and every block to add by what's selected.

Every edit is given a definition and returns a new one, never changing what it was given: a part hands it to the
studio's `apply`, and undo follows. One that can't be made returns the definition it was given, the same object.

**In a variant** (its id given), an edit lands in its `overrides`, as core draws a variant: a prop or a binding
changed, its styles and those bound to data, its states and its Style when (a value taken away a `null` over the base's), a node hidden or
reordered among its siblings. Structure is the base's, the same in every variant, so a move to another parent, a new
block, and a change to a node's action or rule are refused there.

Its `tour` (`tour.ts`) adds four steps to the studio's, shown on a node of the open widget: click anything to edit it,
drag to move, Layers, and Select or Try.
