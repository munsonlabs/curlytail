# @curlytail/pegboard/docks

Dockable panels for Vue. Each side of a page is a dock: a column of groups. A group's panels are its tabs, one open at a
time, and the open groups share the side's height. A panel's head drags it onto another group as a tab, between groups
to split the side, or to the other side. A panel can float beside an element instead (what's selected, say) and follow
it. Where everything is, which panels are open and how wide each side is are remembered in localStorage.

It draws little chrome of its own: `DockGroup` is a surface with a panel's head. The components lay out and move what
your slots draw, in the accent `--editor-primary`. `--dock-side-accent` and `--dock-drop-zones-accent` give another, and
`--dock-side-gap` is the space between a side's groups. Dragging is [`/drag`](#/drag-guide)'s.

```vue
<script setup lang="ts">
import { DockDropZones, DockFloating, DockSide, startPanelDrag, useDocks } from '@curlytail/pegboard/docks'

const docks = useDocks({
  storageKey: 'my-editor',
  panels: [
    { id: 'layers', label: 'Layers', side: 'start', fit: true },
    { id: 'theme', label: 'Theme', side: 'end' },
    { id: 'json', label: 'JSON', side: 'end' },
    { id: 'inspector', label: 'Inspector', float: true, width: '16rem' },
  ],
})
</script>

<template>
  <DockSide v-for="side in ['start', 'end']" :key="side" :docks="docks" :side="side" class="editor-side" :class="`editor-side--${side}`">
    <template #group="{ group }">
      <section>
        <header @pointerdown="startPanelDrag(docks, group.active.id, $event)">{{ group.active.label }}</header>
        <component :is="views[group.active.id]" />
      </section>
    </template>
  </DockSide>
  <DockFloating v-for="panel in docks.floatingOpen.value" :key="panel.id" :docks="docks" :panel="panel" :anchor="selectedElement">
    <Inspector />
  </DockFloating>
  <DockDropZones :docks="docks" />
</template>
```

Or, for an editor's usual layout, `<DockLayout :docks="docks" />` draws all of it at once: each side under the top bar,
the sheet on a phone, and the drop zones. Each panel is its `component`, or what the `#panel` slot draws. Each side
grows out of the button whose `data-panel-button` names that panel: one id, or several, space-separated, for a menu of
them.

A panel is `{ id, side?, group?, float?, open?, width?, fit?, weight? }`:

- It starts on its `side` (`start` by default) in a group of its own. Panels that name the same `group` start as its
  tabs.
- `float: true` starts it floating.
- `width` is its natural width. A side takes its widest open panel's width until its edge is dragged.
- `fit` makes it only as tall as what's in it, until the gap beside it is dragged.
- `weight` is its group's starting share of the side's height (1 unless it says).

**Sharing the height.** Dragging the gap between any two stacked groups, `fit` or not, keeps it under the pointer. Both
groups get a share of the height from then on, remembered under `storageKey`, each scrolling what doesn't fit.

- No group is made less than 7.5rem, and a `fit` one already shorter is kept as it is.
- The groups that stretch are weighed by what's drawn as the gap moves, so weights remembered from before don't matter.
- Double-clicking the gap puts both back as they were, a `fit` one fitting again. `resetDocks` puts back every one.

Anything else on a panel is yours.

**Left to right and right to left.** A side is named as the line of text runs, `start` or `end`. Left to right, the
start is on the left. Right to left (`BaseApp`'s `dir`), everything's mirrored, and the `start` side is on the right.

- Place each side by its start and end (`.editor-side--start { inset-inline-start: 0.75rem }`).
- Keep what's between the sides clear of `inset` the same way (`insetInlineStart: docks.inset.value.start`).
- The edges widen a side the way they're dragged, and a floating panel goes first toward the line's end.
- A swipe across the sheet turns to the next panel the way the line runs.

| Export                                                            | Does                                                                      |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `useDocks({ panels, storageKey, widths, canvasMin, sheetBelow })` | The docks' state, as refs and functions                                   |
| `DockSide`                                                        | A side's column of open groups, with its resizing edge                    |
| `DockGroup`                                                       | A group as the `#group` slot draws it: a head, tabs and the open panel    |
| `DockFloating`                                                    | A floating panel beside `anchor()`                                        |
| `DockDropZones`                                                   | Where a dragged panel can land, and what landing there does               |
| `startPanelDrag(docks, id, event)`                                | Drags panel `id` from a `pointerdown` on its head                         |
| `DockPlaceButton`                                                 | A panel head's button that docks a floating panel, or floats a docked one |
| `DockSheet`                                                       | On a phone, the panels one at a time in an `EditorSheet`                  |
| `DockLayout`                                                      | All of it laid out over an editor at once                                 |
| `dropZones(docks, { rightToLeft })`                               | The places a panel can land, from what's on screen                        |
| `defaultDocks`, `reconcileDocks`, `movePanel`, `locate`, `SIDES`  | The layout rules, as pure functions                                       |

**`useDocks`** gives back:

- `panels` (the open ones, by id), `docks` (where each is), `groupsOn(side)`, `openOn` and `floatingOpen`;
- `showPanel`, `togglePanel`, `movePanel` and `resetDocks`;
- `sideWidth`, `panelWidth` and `resizeSide` (a side is never wider than 45% of the page's room);
- `groupWeight`, `groupSized` (whether its gap was dragged) and `setGroupWeights` (how a side's height is shared);
- `inset` (what each side takes), `lastToggled`, `panelDrag`, `widths`, the sides' widths it was given, and `room`,
  the page's (`usePageRoom()`), which a panel pinned beside it narrows.

When the open sides would leave the canvas less than `canvasMin` px, they're `overlaid`: they float over it, and
`inset` is nothing. Then, opening a panel on one side closes the other's. When both are open with too little room, as it starts or as the window
shrinks, the side opened last stays (the start, before any is opened).

On a page narrower than `sheetBelow` px (640), a phone's or one a pinned panel has squeezed, `sheet` is true and no side
is drawn. `sheetPanel` is the
one panel `showPanel` and `togglePanel` put in `DockSheet`. `shown(id)` says whether a panel's showing, there or beside
the canvas, and `closeSheet()` closes it. The layout for a wider screen is left as it was.

**`DockSide`.** `#group` draws each open group, given `{ group, side }`, with `group.active` its open panel. Closed
groups keep their place but aren't drawn. Between two groups that stretch is a gap that drags to share their height.
Position the side with a class.

**`DockGroup`** draws the open panel under a head that drags it. The head has the group's other panels as tabs, the
panel's `actions` (or the `actions` slot's, given `{ panel }`), float and close. Its slot (`{ panel }`) draws the panel,
or its `component` without one.

**`DockFloating`** stays clear of `around(anchor)`, of the docks and of the screen's edges. Its slot is the panel.

**`DockDropZones`.** `#ghost` (`{ panel }`) follows the pointer.

**`startPanelDrag`** drags the panel to wherever it's let go. A press that doesn't move is a click. A finger drags it
once it's held the head still for a moment, and the head lifts. A finger that moves first is a scroll.

**`DockPlaceButton`** takes `docks` and `id`. It docks a floating panel on a `side` (`end` by default), or floats a
docked one by what's selected.

**`DockSheet`** sits beside the page, with a button in its head for each of the other panels.

- It opens part way up, and its handle drags it up to nearly the whole screen.
- A finger swiped sideways across it moves to the next panel or the one before, in `panels`' order, sliding in from
  that side. A swipe on a field, a slider or something that scrolls sideways doesn't.
- It takes `docks`, and a default slot drawing the panel, given `{ panel }`, as `DockGroup`'s does. `#actions`, given
  `{ panel }`, go in its head before the other panels' buttons.
- `docks` is `useDocks()`'s answer, or it wrapped in `reactive()`, as for `DockPlaceButton`.

**`DockLayout`** draws:

- each side's `DockSide` under the top bar (`--dock-layout-top`, 3.75rem), `--dock-layout-edge` (0.75rem) from the
  edges, its groups `DockGroup`s;
- each side growing out of the button whose `data-panel-button` names the panel opened last on it, and shrinking back
  into it (`spawnFrom`, `returnTo`);
- the `DockSheet` on a phone;
- the `DockDropZones`, with a dragged panel's icon and label following the pointer.

`#panel` (`{ panel }`) draws a panel in its group or the sheet, or its `component` without one. Put `DockLayout` in an
element that's `position: relative`, and a `DockFloating` beside it.

**The layout rules** are where panels start (`defaultDocks`), a remembered layout made to fit the panels there are now
(`reconcileDocks`), moving one (`movePanel`) and finding one (`locate`). A layout saved with `left` and `right` sides,
from before they were `start` and `end`, is read as those.
