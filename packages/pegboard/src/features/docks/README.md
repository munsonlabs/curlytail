# @curlytail/pegboard/docks

Dockable panels for Vue: each side of a page a column of groups, its panels dragged between them, floated and
remembered. How to use it: [Docks, in depth](https://curlytail-pegboard.pages.dev/#/docks-guide), in the playground.

| File                          | What it is                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------------- |
| `index.ts`                    | The entry                                                                           |
| `scripts/useDocks.ts`         | `useDocks`, the docks' state as refs and functions, remembered under `storageKey`   |
| `scripts/layout.ts`           | The layout rules as pure functions: `defaultDocks`, `reconcileDocks`, `movePanel`   |
| `scripts/panelDrag.ts`        | `startPanelDrag`, a panel dragged from its head, and `dropZones`, where it can land |
| `components/DockSide/`        | A side's column of open groups, the gaps between them and its resizing edge         |
| `components/DockGroup/`       | A group: a head that drags it, the other panels as tabs, and the open panel         |
| `components/DockFloating/`    | A floating panel kept beside its anchor and clear of the docks                      |
| `components/DockDropZones/`   | Where a dragged panel can land, drawn while it's dragged                            |
| `components/DockPlaceButton/` | A head's button that docks a floating panel, or floats a docked one                 |
| `components/DockSheet/`       | On a phone, the panels one at a time in an `EditorSheet`                            |
| `components/DockLayout/`      | All of it laid out over an editor at once                                           |

Its types are in `src/types/docks.ts`.

## Changing it

- It draws little chrome of its own: the components lay out and move what an app's slots draw. Dragging is
  [`../drag`](../drag)'s.
- Sides are `start` and `end`, as the line runs, so right to left mirrors everything. A layout saved with `left` and
  `right`, from before, is read as those (`reconcileDocks`).
- A remembered layout is made to fit the panels there are now, so a panel added or taken away never breaks it.
- The groups that stretch are weighed by what's drawn as a gap moves, so weights remembered from before don't matter.
  No group is made less than 7.5rem.
- With too little room for the canvas (`canvasMin`), the sides are `overlaid`, and opening one side closes the other.
  Under `sheetBelow` (640px) no side is drawn, and the wider layout is left as it was.
- A finger drags a head only once it's held still for a moment; one that moves first is a scroll.
