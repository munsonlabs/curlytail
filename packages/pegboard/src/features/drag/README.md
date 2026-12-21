# @curlytail/pegboard/drag

Drag and drop over [Pragmatic drag and drop](https://atlassian.design/components/pragmatic-drag-and-drop), as
composables and components for a Vue editor over plain functions. What's dragged is plain data. Where it lands is worked
out from the pointer, so the same rules answer wherever it's dropped. Each function registers, and returns a function
that undoes it.

A mouse drags at once. A finger drags what it has held still for a moment (400ms, moving less than 8px). The element
lifts a little as it's ready (`[data-drag-lifted]`, raised by pegboard's stylesheet). A finger that moves first is
scrolling, and the page scrolls. `dragSource` works so, and with it `draggables`, `vDrag`, the composables and a docked
panel's head.

```js
import { combine, dragSource, dropZone } from '@curlytail/pegboard/drag'

const stop = combine(
  dragSource(card, { item: () => ({ id: 'card' }) }),
  dropZone(list, {
    accepts: (item) => !!item.id,
    over: ({ x, y }) => showLine(x, y),
    drop: ({ item, x, y }) => move(item.id, x, y),
  }),
)
```

| Export                                          | Does                                                             |
| ----------------------------------------------- | ---------------------------------------------------------------- |
| `dragSource(el, options)`                       | Makes `el` draggable, carrying `item()`                          |
| `dropZone(el, options)`                         | Takes the drops `accepts(item)` allows                           |
| `draggables(root, selector, options)`           | Makes every element matching `selector` in `root` draggable      |
| `vDrag`                                         | `dragSource` as a directive: `v-drag="{ item, onStart, onEnd }"` |
| `autoScroll(el)`                                | Scrolls `el` as a drag nears its edges                           |
| `watchDrags({ start, end })`                    | Hears every drag, wherever it's dropped                          |
| `combine(...stops)`                             | One function that undoes them all                                |
| `scrub(event, write)`                           | Drags a field's name to change its value, as design tools do     |
| `pointerDrag(event, { move, end })`             | Follows a press from its `pointerdown`, with how far it's come   |
| `whenHeld(event, lift)`, `lift(el)`, `HOLD_FOR` | A finger's long press, and drawing an element lifted             |

- **`dragSource`** also takes `canDrag`, `onStart` and `onEnd`.
- **`dropZone`**'s `over`, `leave` and `drop` get `{ item, x, y, element }`. Its `effect` is `move`, `copy`, or a
  function of the item.
- **`draggables`** keeps up as the elements come and go, for what something else draws.
- **`vDrag`** makes its element draggable while it's set.
- **`scrub`** calls `write(steps, { record, event })` for each step of 6px. `record` is true only on the first, so one
  undo takes the drag back. `event` is the move, for its Shift or Alt.
- **`pointerDrag`** is for resizing, scrubbing and panning, not dropping.
- **`whenHeld`** calls `lift()` once the press from `event` has held still for `delay` ms (`HOLD_FOR`, 400) within
  `within` px (8). It never does if the finger moved first or let go.
- **`lift(el)`** draws `el` lifted (`data-drag-lifted`) and stops a finger scrolling. It returns what sets it down.

## In a component

The composables register on an element and clean up after themselves. The element is a ref, or a getter that gives
nothing while they shouldn't. A drop target says where a drop would land, and `DropIndicator` draws it.

```vue
<script setup lang="ts">
import { DragHandle, DropIndicator, indicatorFor, useDraggables, useDropTarget } from '@curlytail/pegboard/drag'

const list = ref()
useDraggables(list, '[data-id]', (row) => ({ id: row.dataset.id }))
const landing = useDropTarget(list, {
  accepts: (item) => !!item.id,
  find: ({ x, y }) => {
    const row = document.elementFromPoint(x, y)?.closest('[data-id]')
    if (!row) return
    const rect = row.getBoundingClientRect()
    const position = y < rect.top + rect.height / 2 ? 'before' : 'after'
    return { id: row.dataset.id, position, indicator: indicatorFor(rect, position) }
  },
  drop: (where, { item }) => move(item.id, where.id, where.position),
})
</script>

<template>
  <ul ref="list">
    …
  </ul>
  <DropIndicator :at="landing?.indicator" fixed />
  <DragHandle axis="x" label="Resize" :step="16" @start="from = width" @move="({ dx }) => (width = from + dx)" @nudge="(step) => (width += step)" />
</template>
```

| Export                                                                           | Does                                                        |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `useDropTarget(el, { accepts, effect, find, drop })`                             | Takes drops, and says where one would land                  |
| `useDraggables(root, selector, itemOf)`                                          | Makes the elements matching `selector` draggable            |
| `useAutoScroll(el)`, `useDragging(pick)`                                         | Scrolling near the edge, and what's being dragged           |
| `<DropIndicator :at fixed>`, `indicatorFor(rect, position, { axis, thickness })` | The line before or after, or the box inside, where it lands |
| `<DragHandle axis label step value min max>`                                     | An edge or gap to drag                                      |

- **`useDropTarget`** returns a ref holding `find(at)`'s answer while a drag is over: where it'd land. On letting go,
  `drop(where, at)` gets it.
- **`useDraggables`** keeps up as the elements come and go. Each carries `itemOf(element)`, or isn't draggable where
  that's nothing.
- **`useDragging(pick)`** is `pick(item)` of what's being dragged anywhere, or nothing.
- **`DragHandle`** emits `start`, `move({ dx, dy })` and `end`. With a `step`, the arrow keys emit `nudge`. Its slot
  draws it, given `lit`. `value` (between `min` and `max`, 0 and 100 by default) is where it is, for a screen reader.
