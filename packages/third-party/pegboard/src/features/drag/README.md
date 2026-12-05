# @munsonlabs/pegboard/drag

Drag and drop over [Pragmatic drag and drop](https://atlassian.design/components/pragmatic-drag-and-drop): composables and components for a Vue editor, over plain functions. What's dragged is plain data; where it lands is worked out from the pointer, so the same rules answer wherever it's dropped. Each function registers, and returns a function that undoes it.

A mouse drags at once. A finger drags what it has held still for a moment (400ms, moving less than 8px), which lifts a little as it's ready (`[data-drag-lifted]`, raised by pegboard's stylesheet); a finger that moves first is scrolling, and the page scrolls. `dragSource` (and so `draggables`, `vDrag` and the composables) and a docked panel's head both work so.

```js
import { combine, dragSource, dropZone } from '@munsonlabs/pegboard/drag'

const stop = combine(
  dragSource(card, { item: () => ({ id: 'card' }) }),
  dropZone(list, {
    accepts: (item) => !!item.id,
    over: ({ x, y }) => showLine(x, y),
    drop: ({ item, x, y }) => move(item.id, x, y),
  }),
)
```

| Export                                                             | Does                                                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dragSource(el, options)`                                          | Makes `el` draggable, carrying `item()`; `canDrag`, `onStart`, `onEnd`.                                                                                                                                                                                                         |
| `dropZone(el, options)`                                            | Takes the drops `accepts(item)` allows: `over`, `leave` and `drop` get `{ item, x, y, element }`. `effect`: `move`, `copy`, or a function of the item.                                                                                                                          |
| `draggables(root, selector, options)`                              | Every element matching `selector` inside `root` draggable as they come and go, for what something else draws.                                                                                                                                                                   |
| `vDrag`                                                            | `dragSource` as a directive: `v-drag="{ item, onStart, onEnd }"`, draggable while it's set.                                                                                                                                                                                     |
| `autoScroll(el)`                                                   | Scrolls `el` as a drag nears its edges.                                                                                                                                                                                                                                         |
| `watchDrags({ start, end })`                                       | Hears every drag, wherever it's dropped.                                                                                                                                                                                                                                        |
| `combine(...stops)`                                                | One function that undoes them all.                                                                                                                                                                                                                                              |
| `scrub(event, write)`                                              | Drags a field's name to change its value, as design tools do: `write(steps, { record, event })` each step of 6px, `record` only on the first, so one undo takes the drag back; `event` is the move, for its Shift or Alt.                                                       |
| `pointerDrag(event, { move, end })`                                | Follows a press from its `pointerdown`, with how far it's come: for resizing, scrubbing and panning, not dropping.                                                                                                                                                              |
| `whenHeld(event, lift, { delay, within })`, `lift(el)`, `HOLD_FOR` | A finger's long press: `lift()` once the press from `event` has held still `delay` ms (`HOLD_FOR`, 400) within `within` px (8), never if it moved first or let go; `lift(el)` draws `el` lifted (`data-drag-lifted`) and stops a finger scrolling, returning what sets it down. |

## In a component

The composables register on an element (a ref, or a getter that's nothing while they shouldn't) and clean up after themselves. A drop target says where a drop would land; `DropIndicator` draws it.

```vue
<script setup lang="ts">
import { DragHandle, DropIndicator, indicatorFor, useDraggables, useDropTarget } from '@munsonlabs/pegboard/drag'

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

| Export                                                                           | Does                                                                                                                                                                                                                      |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useDropTarget(el, { accepts, effect, find, drop })`                             | Takes drops; the ref it returns is `find(at)`'s answer while a drag is over (where it'd land), and `drop(where, at)` gets it on letting go.                                                                               |
| `useDraggables(root, selector, itemOf)`                                          | The elements matching `selector` draggable as they come and go, each carrying `itemOf(element)`, or left be where that's nothing.                                                                                         |
| `useAutoScroll(el)`, `useDragging(pick)`                                         | Scrolling as a drag nears the edge; what's being dragged anywhere (`pick(item)`), or nothing.                                                                                                                             |
| `<DropIndicator :at fixed>`, `indicatorFor(rect, position, { axis, thickness })` | The line before or after, or the box inside, where something lands.                                                                                                                                                       |
| `<DragHandle axis label step value min max>`                                     | An edge or gap to drag: `start`, `move({ dx, dy })`, `end`, and with a `step` the arrow keys (`nudge`); its slot draws it, given `lit`. `value` (between `min` and `max`, 0 and 100) is where it is, for a screen reader. |
