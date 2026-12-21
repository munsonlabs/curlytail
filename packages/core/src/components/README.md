# core/src/components

A **component** is a definition with `kind: 'component'`: a tree of blocks with declared `props` where a widget has a
`match`. Each prop has its type, and may have a `default` (what a use that doesn't set it gets), a `description`, and an
`example`, what an editor draws it with on its own, never what a use gets. A widget uses it as a block whose type is its id, giving its props values or binding them as a Text's.

| File         | What it does                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `define.ts`  | No Vue: `isComponent`; `fitsPropType`, whether a value is one a type of prop holds, and `typeWords`, the type in words; `PROP_ACCEPTS`, the types a use can bind each type of prop to; `propSpecs`, its props as a block's, a missing default `null`; `SLOT_SPEC` and `slotName`; `componentSpec`, it as a block (a container when it has a Slot, its named Slots its slots); `blocksWithComponents`, the one way components become blocks |
| `specs.ts`   | `withComponentSpecs(kit, definitions)`: the kit with a library's components and the Slot as specs alone (`specOnly`), to check a widget using one with, as publishing and a library loader do; it draws nothing                                                                                                                                                                                                                            |
| `blocks.ts`  | `withComponents(kit, definitions)`: the kit with each component a block and the `Slot`, the same kit while they're the same, the kit itself with none; what draws a use, and the Slot                                                                                                                                                                                                                                                      |
| `context.ts` | What a component hands the nodes inside it: the components it's inside, the use's children for its Slots, and the context from outside it                                                                                                                                                                                                                                                                                                  |

## How a use draws

1. `<Widget :definitions>` makes its kit with `withComponents`, so `kit.blocks[node.type]` finds a component as it
   finds a Text; an editor drawing one definition passes `withComponents(kit, library)` as its kit.
2. `<WidgetNode>` draws the use as any block: its props from `props` and `bind`, its children in its slots by name.
3. The component draws its `root` with `{ props }` as its locals, so `props.title` reads what the use gave, and no
   wrapper: its root is the use's element, given the use's id and click (`host`) and the component's own `vars`, which its
   nodes read over the widget's. A kit's block, and the Slot, win
   over a component of the same name, and of two with one id the first is the one.
4. Its own nodes are marked `data-nested-node-id`, so an editor selects the use; a `Slot` draws the use's children with
   the context from outside the component, so they're marked `data-node-id`, the widget's own again. A Slot with a
   `name` takes the children whose `slot` is it; the one without, the rest. The studio's inspector names a Slot in its
   Design panel and puts a use's child in one by picking it, so no one types either in the JSON.
5. Its `variants` are picked for each use, as a widget's are, by the use's props (`props.mediaFirst`) and the width
   of its own root, never the widget's, its first width taken at once, so it's first painted in the variant it keeps, and each after it a frame later (a variant it picks may resize the root); its root says which drew as `data-component-variant`. The widget's own
   variants still shape the use and what's in its slots.
6. A component inside itself, however far round, or more than four deep, draws nothing there. It's never picked for
   data (`matchDefinition`) and never shadows a widget.
