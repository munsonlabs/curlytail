# Recipe: an editor

We'll build a small editor for shapes on a canvas, in three steps. Each step is a whole file that runs on its own, and
each grows from the one before it. Put it inside your `BaseApp` ([Start here](#/start-here) shows how), in an element
as tall as the page.

## 1. A toolbar over a canvas

The canvas is a plain element with the class `editor-stage`, pegboard's dotted background. The shapes on it are
buttons, so a click selects one, and the keyboard reaches them too.

`EditorToolbar` is the floating pill of tools. `EditorToolbarToggles` is a group where one tool is chosen at a time,
as its `v-model`, and `EditorToolbarButton` is a plain button in it. The arrow keys move along the toolbar.

<!-- example: ToolbarAndCanvas.vue tall -->

Pick Square or Circle, then click the canvas to put one down.

## 2. An inspector for what's selected

The inspector is an `EditorSurface`, a floating panel, with an `EditorPanelHead` for its title. Its fields are inside
an element with the class `editor-fields`, which makes every field in it small and dense, as a design tool's are.

`NumberField` is a number as design tools edit one: drag its label to change it, or type a sum like `120 + 40`.
`ColourField` opens a colour picker. When nothing is selected, `BaseEmpty` says what to do.

<!-- example: WithInspector.vue tall -->

## 3. Panels you can dock

Last, the inspector and a list of layers become docked panels, from `@munsonlabs/pegboard/docks`. `useDocks` keeps
where each panel is, and remembers it in this browser. `DockSide` draws each side, `DockGroup` draws each panel with
a head you drag, and `DockDropZones` shows where a dragged panel can land.

Drag a panel's head to the other side, or onto the other panel to make them tabs. The toolbar's buttons open and
close them.

<!-- example: WithDocks.vue tall -->

On a phone, the sides aren't drawn: `DockSheet` shows one panel at a time, coming up from the bottom. Each panel's
contents are drawn in both places, so they're written once with `createReusableTemplate`, from `@vueuse/core`.

## Where to go next

- [Docks, in depth](#/docks-guide): floating panels, splitting a side, and everything `useDocks` gives.
- The parts this recipe didn't use: `useHistory` for undo, `SelectionFrame` for handles round what's selected,
  `useCanvasView` to zoom and pan, and the [layer tree](#/tree-guide).
