# core/src/components

A component is a definition with `kind: 'component'`: a tree of blocks with declared `props` where a widget has a
`match`, used in a widget as a block whose type is its id. For a user:
[Components](https://curlytail-docs.pages.dev/core/concepts/components).

| File                | What it does                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------ |
| `componentSpec.ts`  | What a component is as a block, with no Vue                                                |
| `specs.ts`          | `withComponentSpecs(kit, definitions)`: the kit with a library's components as specs alone |
| `withComponents.ts` | `withComponents(kit, definitions)`: the kit with each component a block, and the `Slot`    |
| `context.ts`        | What a component hands the nodes inside it                                                 |

## How a use draws

1. `<Widget :definitions>` makes its kit with `withComponents`, so `kit.blocks[node.type]` finds a component as it
   finds a Text. A kit's block, and the Slot, win over a component of the same name; of two with one id, the first.
2. `<WidgetNode>` draws the use as any block: its props from `props` and `bind`, its children in its slots by name.
3. The component draws its `root` with `{ props }` as its locals. There's no wrapper: its root is the use's element,
   given the use's id and click (`host`) and the component's own `vars`.
4. Its own nodes are marked `data-nested-node-id`, so an editor selects the use. A `Slot` draws the use's children with
   the context from outside the component, so they're marked `data-node-id`, the widget's own again.
5. Its variants go by the use's props and its own root's width. The first width is taken at once, so it's first painted
   in the variant it keeps; each after is taken a frame later, as a variant may resize the root.

## Changing it

- `blocksWithComponents` (`componentSpec.ts`) is the one way components become blocks. `specs.ts` adds them as specs alone, to
  check with, and draws nothing.
- `withComponents` answers the same kit while the components are the same, and the kit itself when there are none.
