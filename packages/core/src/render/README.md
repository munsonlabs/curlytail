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

## Drawing a widget

`Widget.vue` draws a definition: a root element marked with the widget's id, and its root node. Given `definitions`
instead, it draws the first whose `match` holds for its `data`, and picks again as the data changes. When none does, it
draws its `fallback` slot, given the data. With neither, it throws a `[curlytail] …` sentence.

**Its variants** (`definitions/variants.ts`) are those its `variant` prop pins: one id, or several separated by spaces,
those it hasn't got left out, and `base` for none. Else, in each group, it draws the first whose rule holds for:

- its data;
- its own width (`useWidth.ts`, a `ResizeObserver` on its root element). The root may arrive after it mounts. It's
  measured as it's drawn and again before it's first painted, so it's first painted in the variant it keeps;
- the scheme it's drawn in.

It follows each as it changes, else draws the base. It marks its root `data-variant` with them, separated by spaces, and
says them in a `variant` event whenever they change.

**Its scheme** is its `scheme` prop, `light` or `dark`, else the device's (`auto`, `theme/scheme.ts`).

**Its look** is set on its root as CSS variables, the last winning:

1. its `color-scheme`;
2. its kit's own tokens' defaults;
3. the kit's theme its `theme` prop names (else its first), swapped for its partner in that scheme (`themeForScheme`);
4. the definition's `vars`;
5. the variant's.

It marks the root `data-theme` and `data-scheme`.

**Eager.** A widget on the first screen is drawn `eager`. Its pictures (an Image's, an Avatar's, and those of a widget
drawn inside it) load at once and before the rest (`loading="eager"`, `fetchpriority="high"`). Any other widget's load
lazily, as they near the screen.

**Its kit** is its `kit` prop, else what `provideKit` gave; with neither, it throws a `[curlytail] …` sentence. Its
`data` is the item it draws, its `index` where it sits, and its `context` the app's, else what `provideKit` gave.

It makes the widget's renderer (`renderer.ts`) and provides it to every node below. That's the kit, and reading a value
path through the kit's sources, each set up lazily in the widget's effect scope (`kit/sources.ts`).

## Drawing a node

`WidgetNode.vue` draws one node with the kit's block of its type, and the node's props over its spec's defaults. Each
bound prop is read from its path, over the node's own value. The node's own value is kept while the path reads nothing,
else it's `null`.

It marks its element with `data-node-id`. Inside a component it's `data-nested-node-id`, and a component's root has its
use's id (`../components/`). Then it draws its children inside it when the block holds them, each in the slot of the
block's it names, else its default (`definitions/slots.ts`, `childrenBySlot`).

**Locals.** Each node is given its locals, values read before the kit's sources. The root has none (`NO_LOCALS`). A
Repeat's children (a block whose spec `repeats`) get its own locals and, for each item, `item` and `repeat` over them
(`definitions/scope.ts`, `repeatPosition`). So a Repeat inside a Repeat reads its own item. The kit's sources are still
the widget's, set up once however many items read them.

**Its look.** A node's element is given its `style`, with each `styleWhen` rule that holds over it, and each `bindStyle`
the data gives a value for over those (`definitions/styles.ts`). It's also given the classes and custom properties of
its `hover`, `pressed` and `focus` (`definitions/states.ts`). CSS applies them, so a hover is the browser's and not a
watched pointer. A component's root takes its use's look over its own.

**State.** A widget's own state is its renderer's. `state.open` reads what its definition's `state` starts it as, until
something changes it. The action `state.toggle.open` flips it, past the guard like any action. Each drawn widget has its
own, which starts over when it's drawn again.

**`if`.** A node with an `if` is drawn only while its test holds (`definitions/match.ts`), its paths read through the
sources as a binding's are. While it's hidden, none of its children are drawn either.

A node of a type no block has draws nothing, and the rest still draws. Drawing never changes the definition.

## Loading what it draws

Given `definitions` and a kit with a `library` (a library loader's), a `<Widget>` whose data matches none of them loads
the one it matches (`library.loadFor`), never one drawn around it. It draws it once it's in. So an app needn't load what
its items need, nor know which widgets draw others.

## A widget inside a widget

A widget can draw another inside it (`nesting.ts`). Each `<Widget>` provides what a Widget block inside it draws with:

- its kit and its `definitions`;
- its data, context, theme and scheme, and whether it's eager;
- how deep it is, and the widgets drawn around it;
- its own component, handed down because the block importing it would be a cycle.

A widget already drawn around it, directly or through others, draws nothing there. Nor does one deeper than `MAX_DEPTH`
(4) under the outermost. When it matches by data, it takes the first that matches of the rest.

A nested widget's nodes are marked `data-nested-node-id` (its renderer is `nested`), so an editor picks the Widget block
they're drawn by. Its own nodes are never a component's, though the block is in one. Only the outermost is tracked as a
view.

## Fetching

A path under `fetch` reads one of the widget's fetches (`fetching.ts`, `fetchesIn`). It's set up the first time a node
reads it, inside the widget's scope.

- `data` is what its URL answered.
- `loading` is true while the first answer is out.
- `failed` is true when the last one didn't come.

It asks again when its URL changes, and every `every` seconds while the widget is drawn, never after.

`fetchAnswer.ts` has no Vue, so Node can ask too. It gets the JSON at a URL through the kit's `fetch` (else the
browser's), with its reader's headers, read by its `read`. Widgets asking for one URL with the same headers within two
seconds share one request. It's kept by the fetch function that asked, so two apps' answers never mix. A failure isn't
kept.

## Taps and events

A node with an `on.click` runs its action when tapped (`renderer.ts`, `clickHandler`, given to the block's element as
`onClick`). The action and its `arg` are paths read through the locals and the sources as values are, so a button in a
Repeat is handed its own item's. With no `arg`, the action is called with nothing at all, never the click event.

1. The kit's `guard` is asked first, with the action, its argument's value, the node's id and the widget's data, index
   and context. `false`, or a promise of `false`, stops it.
2. Then the kit's `track` hears it, `blocked` or not.
3. The action runs if it may.

A block's own events (its spec's `events`) run the same way (`eventHandlers`). What the node's `on` binds each to runs
past the guard and is heard by the track. It's given what the block emitted when the binding names no `arg`.

The click goes no further, so a Save button inside a tappable card only saves.

`trackViews.ts` tells the `track` once when the outermost widget is half on screen; a widget drawn inside another is
part of its view. It watches nothing for a kit without a `track`.

## The handle

A block whose spec asks for it (`handle: true`) is given the widget's handle as its `curlytail` prop (`handle.ts`,
`createHandle`, over the renderer's `run`). It reaches the app by path, as a binding does, with nothing of Vue, for a
block made with anything (an extension's web component).

- `get(path)` reads a value now.
- `subscribe(path, listener)` hears it now and each time it changes, and answers what stops it. It stops with the widget
  besides.
- `do(action, value)` runs an action as a tap runs it, past the guard and heard by the track. A path that reads no
  function does nothing.

What it hands over is a plain copy: lists and objects with nothing of this page's reactivity in them.

## When a block fails

A block that throws as it's set up or drawn stops only itself (`failures.ts`, `stoppedDrawing`). That reads where Vue
says an error happened: in words in development, and as a `#runtime-N` code in a production build.

- Its node draws nothing, and the rest of the widget draws.
- The kit's `track` hears `{ type: 'error', widget, node, drawing: true, error }`.
- Once it's changed, it's tried again.

An error in a node's own drawing reaches the node above it first (the root's, `<Widget>`), which tells that node, as
only it can stop drawing itself. An error anywhere else, an action's or a watcher's, stops nothing. The track hears it
with `drawing: false`, and the widget stays as it was.

## Placeholders

An editor gives `<Widget>` a `placeholder` slot. Every node of the widget's own (never a nested widget's) that failed,
or drew nothing, draws it beside the block.

- Whether it drew is found by `drawn.ts` (`drewSomething`), through the components and fragments a block draws with.
- The placeholder is in an element with the node's ids, so it can be picked.
- It's handed the `node`, its `block`, the path it read that was `empty`, and the `error` it failed with, so the editor
  says why in its own words.

The block stays drawn, so the moment it has something the placeholder goes. A container's nothing is its children's, a
Slot's is its use's children's, and a component's root's is its use's, so none of those stands one in. An app gives no
placeholder slot, so none is drawn.
