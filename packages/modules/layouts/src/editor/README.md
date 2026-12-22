# layouts/src/editor

`useLayoutEditor.ts` has `createLayoutEditor(props, { write, panels })`, the state every part of a `<LayoutEditor>`
shares. It's given to them with `provideLayoutEditor`, and read with `useLayoutEditor()`.

The layout is one document edited two ways: by the parts (`apply`) and as JSON (`edit`). Undo works across both
(pegboard's `useEditableDocument`). A drag of a slot's edge is one undo step however far it goes (`resize`).

It holds:

- what's drawn: the screen and its preview width; light, dark or the page's; the variant pinned and the one drawn; and
  who's reading, a copy of the app's `context`;
- what's picked (`selected`);
- Simple or Full, and the docks;
- how far the bars have folded (`compact`);
- what `validateLayout` finds.
