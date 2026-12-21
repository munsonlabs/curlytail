# editor/src/component

A component's own parts in the bottom bar, in place of when it draws (a component is never picked for data).

| File                 | What it is                                                                     |
| -------------------- | ------------------------------------------------------------------------------ |
| `ComponentProps.vue` | Its props, which each use gives it and which it reads inside as `props.<name>` |
| `UsedByPopover.vue`  | What draws it, each opened from there                                          |
| `componentEdit.ts`   | Pure edits to a copy: its props added, removed, renamed or set                 |
| `readDefault.ts`     | A default as typed for a prop's type, and as it's shown                        |
| `withPropValues.ts`  | A component on its own, drawn as a use giving it its examples would draw it    |

**`ComponentProps.vue`.** Each prop has a name, description, type, options, default, example (what it's drawn with
here), and whether it's required. Renaming one renames every binding in the component that reads it. A prop is added
there, and deleted from its ⋯, which says how many uses set it.

**`UsedByPopover.vue`** says “Used by N: changing it changes them”, or “Not used yet: add it to a widget like any block,
from Insert.”

**`componentEdit.ts`.** A prop renamed is renamed in its bindings, `if`s and variants too. A field left empty is taken
out. It also says what uses a component, and how many uses set a prop.

**`withPropValues.ts`.** Each prop's example, else its default, is what `props.<name>` reads. It's a `props` source of
the kit the component is drawn with, so the examples pick its variants too. The canvas and a `DraftCard` draw with it.
