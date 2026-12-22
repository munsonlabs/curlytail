# @curlytail/pegboard/drag

Drag and drop over [Pragmatic drag and drop](https://atlassian.design/components/pragmatic-drag-and-drop), as plain
functions with composables and components over them. How to use it:
[Drag, in depth](https://curlytail-pegboard.pages.dev/#/drag-guide), in the playground.

| File                        | What it is                                                                             |
| --------------------------- | -------------------------------------------------------------------------------------- |
| `index.ts`                  | The entry                                                                              |
| `scripts/dnd.ts`            | `dragSource`, `dropZone`, `draggables`, `vDrag`, `autoScroll`, `watchDrags`, `combine` |
| `scripts/useDrag.ts`        | The composables: `useDropTarget`, `useDraggables`, `useAutoScroll`, `useDragging`      |
| `scripts/landing.ts`        | `indicatorFor`, where a drop would land drawn as a line or a box, and its callbacks    |
| `scripts/longPress.ts`      | `whenHeld`, `lift` and `HOLD_FOR`: a finger's long press before it drags               |
| `scripts/pointerDrag.ts`    | `pointerDrag`, a press followed for resizing and panning, not dropping                 |
| `scripts/scrub.ts`          | `scrub`, a field's name dragged to change its value                                    |
| `components/DragHandle/`    | An edge or gap to drag, nudged with the arrow keys                                     |
| `components/DropIndicator/` | The line before or after, or the box inside, where a drop lands                        |
| `components/InsertPanel/`   | What can be put on a canvas, by group, searched: clicked to insert, or dragged onto it |

Its types are in `src/types/drag.ts`.

## Changing it

- What's dragged is plain data, and where it lands is worked out from the pointer, so the same rules answer wherever
  it's dropped.
- Each function registers and returns a function that undoes it. The composables clean up after themselves, their
  element a ref or a getter that gives nothing while they shouldn't register.
- A mouse drags at once. A finger drags what it's held still for `HOLD_FOR` (400ms, within 8px), lifted
  (`[data-drag-lifted]`); one that moves first scrolls. `dragSource`, and everything made of it, works so.
- `scrub` records only its first step (`record: true`), so one undo takes the whole drag back.
