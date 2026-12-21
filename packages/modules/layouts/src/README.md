# layouts/src

`index.ts` is the entry: `<LayoutEditor>` and the model. `studio.ts` is the `./studio` entry, the module. Each folder
is one part.

`LayoutEditor.vue` lays the editor out: the canvas, the docks (pegboard's `DockLayout`), the bars and the slot's
popover, with its shortcuts and how its bars fold. `layoutIcons.ts` adds the Lucide icons it draws beyond pegboard's and
the editor's.

| Folder    | What it holds                                                                                     |
| --------- | ------------------------------------------------------------------------------------------------- |
| `model/`  | The layout as data: slots, order, sections, variants, each edit a new layout                      |
| `editor/` | The editor's state, which every part shares: the layout with undo, what's drawn and what's picked |
| `canvas/` | The layout drawn on the samples, where a slot is picked, resized and moved; its popover           |
| `bars/`   | The bars floating round the canvas                                                                |
| `panels/` | What the docks hold: Insert, Slots, the JSON, and the issues                                      |
| `studio/` | The module's pages: the Layouts page and its cards, and the editor on one layout                  |
| `types/`  | The shapes the model shares                                                                       |

`canvas/` also has the line saying which variant draws. `panels/`' Slots has which pages the layout is for, its full
widths and each section's band. `types/` has a layout edited with the id to select after it, a slot's fields, a band's
properties and steps, and what the canvas says of a drag.
