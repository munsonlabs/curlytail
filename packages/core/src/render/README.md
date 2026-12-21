# core/src/render

`Widget.vue` draws a definition: a root element marked with the widget's id, and its root node. Given `definitions` instead, it draws the first whose `match` holds for its `data`, picking again as the data changes, and its `fallback` slot, given the data, when none does; with neither, a `[curlytail] …` sentence. It draws its definition's variants (`definitions/variants.ts`): those its `variant`
prop pins (one id, or several separated by spaces, those it hasn't got left out), `base` for none, else in each group
the first whose rule holds for its data, its own width (`useWidth.ts`, a `ResizeObserver` on its root element, which
may arrive after it mounts, measured as it's drawn and again before it's first painted, so it's first painted in the variant it keeps) and the scheme it's drawn in, following each as it changes, else the base. It marks its root
`data-variant` with them, separated by spaces, and says them in a `variant` event whenever they change. It is drawn in a scheme: its `scheme`
prop, `light` or `dark`, else the device's (`auto`, `theme/scheme.ts`). It sets its look on its root as CSS variables,
last winning: its `color-scheme`, its kit's own tokens' defaults, the kit's theme its `theme` prop names (else its
first) swapped for its partner in that scheme (`themeForScheme`), the definition's `vars`, then the variant's; and
marks it `data-theme` and `data-scheme`. A widget on the first screen is drawn `eager`: its pictures (an Image's, an
Avatar's, those of a widget drawn inside it) load at once and before the rest (`loading="eager"`,
`fetchpriority="high"`), where any other's load lazily, as they near the screen. Its kit is its `kit`
prop, else what `provideKit` gave (with neither, a `[curlytail] …` sentence); its `data` is the item it draws, its
`index` where it sits, and its `context` the app's, else what `provideKit` gave. It makes the widget's renderer
(`renderer.ts`) and provides it to every node below: the kit, and reading a value path through the kit's sources, each
set up lazily in the widget's effect scope (`kit/sources.ts`). `WidgetNode.vue` draws one node with the kit's block of
its type and the node's props over its spec's defaults, each bound prop read from its path over the node's own value (kept while the path reads
nothing, else `null`). It marks its element with `data-node-id` (`data-nested-node-id` inside a component, and a component's root its use's id: `../components/`), then draws its children inside it when the block holds
them, each in the slot of the block's it names, else its default (`definitions/slots.ts`, `childrenBySlot`). Each node is given its **locals**, values read before the kit's sources: the root none (`NO_LOCALS`), a Repeat's
children (a block whose spec `repeats`) its own and, for each item, `item` and `repeat` (`definitions/scope.ts`,
`repeatPosition`) over them, so a Repeat inside a Repeat reads its own item. The kit's sources are still the widget's,
set up once however many items read them. A node's element is given its look: its `style` with each `styleWhen` rule that holds over it and each `bindStyle` the data gives a value over those (`definitions/styles.ts`), and the classes and custom properties of its `hover`, `pressed` and `focus` (`definitions/states.ts`), which CSS applies, so a hover is the browser's and not a watched pointer; a component's root takes its use's over its own. A widget's own **state** is its renderer's: `state.open` reads what its definition's `state` starts it as until something changes it, and the action `state.toggle.open` flips it, past the guard like any action; each drawn widget has its own, which starts over when it's drawn again. A node with an `if` is drawn only while its test holds (`definitions/match.ts`), its paths read through the sources as a binding's are; hidden, none of its children are drawn either. A node of a type no block has draws nothing, and the rest still draws. Drawing never changes the definition.

Given `definitions` and a kit with a `library` (a library loader's), a `<Widget>` whose data matches none of them loads
the one it matches (`library.loadFor`), never one drawn around it, and draws it once it's in: an app needn't load
what its items need, nor know which widgets draw others.

A widget can draw another inside it (`nesting.ts`): each `<Widget>` provides what a Widget block inside it draws with,
its kit, its `definitions`, its data, context, theme, scheme and whether it's eager, how deep it is and the widgets drawn around it, and its
own component, handed down because the block importing it would be a cycle. A widget already drawn around it, directly
or through others, draws nothing there, nor does one deeper than `MAX_DEPTH` (4) under the outermost: matching by data,
the first that matches of the rest. A nested widget's nodes are marked `data-nested-node-id` (its renderer is
`nested`), so an editor picks the Widget block they're drawn by, and its own are never a component's, though the block
is in one. Only the outermost is tracked as a view.

A path under `fetch` reads one of the widget's fetches (`fetching.ts`, `fetchesIn`), set up the first time a node reads it, inside the widget's scope: `data`, what its URL answered, `loading` while the first answer is out, and `failed` when the last didn't come. It asks again when its URL changes, and every `every` seconds while the widget is drawn, never after. `fetchAnswer.ts`, with no Vue, so Node can ask too: the JSON at a URL through the kit's `fetch` (else the browser's), with its reader's headers, read by its `read`; widgets asking for one URL with the same headers within two seconds share one request, kept by the fetch function that asked, so two apps' answers never mix, and a failure isn't kept.

A node with an `on.click` runs its action when tapped (`renderer.ts`, `clickHandler`, given to the block's element as
`onClick`). The action and its `arg` are paths read through the locals and the sources as values are, so a button in a Repeat is
handed its own item's; with no `arg` the action is
called with nothing at all, never the click event. The kit's `guard` is asked first, with the action, its argument's
value, the node's id and the widget's data, index and context: `false`, or a promise of `false`, stops it. Then the
kit's `track` hears it, `blocked` or not, and the action runs if it may. A block's own events (its spec's `events`) run the same way (`eventHandlers`): what the node's `on` binds each to runs past the guard and is heard by the track, given what the block emitted when the binding names no `arg`. The click goes no further, so a Save button
inside a tappable card only saves. `trackViews.ts` tells the `track` once when the outermost widget is half on screen
(a widget drawn inside another is part of its view), watching nothing for a kit without one.

A block whose spec asks for it (`handle: true`) is given the widget's **handle** as its `curlytail` prop (`handle.ts`,
`createHandle`, over the renderer's `run`): the app reached by path as a binding reaches it, with nothing of Vue, for a block made with anything
(an extension's web component). `get(path)` reads a value now, `subscribe(path, listener)` hears it now and each time it
changes and answers what stops it (it stops with the widget besides), and `do(action, value)` runs an action as a tap
runs it, past the guard and heard by the track; a path that reads no function does nothing. What it hands over is a
plain copy, lists and objects with nothing of this page's reactivity in them.

A block that throws as it's set up or drawn stops only itself (`failures.ts`, `stoppedDrawing`, which reads where Vue
says an error happened, in words in development and as a `#runtime-N` code in a production build): its node draws
nothing, the rest of the widget draws, and the kit's `track` hears `{ type: 'error', widget, node, drawing: true,
error }`; changed, it's tried again. An error in a node's own drawing reaches the node above it first (the root's,
`<Widget>`), which tells that node, as only it can stop drawing itself. An error anywhere else, an action's or a
watcher's, stops nothing: the track hears it with `drawing: false`, and the widget stays as it was.

An editor gives `<Widget>` a `placeholder` slot, and every node of the widget's own (never a nested widget's) that drew
nothing (`drawn.ts`, `drewSomething`, through the components and fragments a block draws with) or failed draws it
beside the block, in an element with the node's ids so it can be picked, handed the `node`, its `block`, the path it
read that was `empty` and the `error` it failed with: the editor says why in its own words. The block stays drawn, so
the moment it has something the placeholder goes. A container's nothing is its children's, a Slot's its use's
children's, and a component's root's its use's, so none of those stands one in. An app gives none, so none is drawn.
