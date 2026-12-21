# core/src/definitions/validate

The checks `validateDefinition` (`../validate.ts`) runs, each a file. None throws. Each answers problems, sentences at
the node (and variant) they're about. What a node reads is checked against its scope (`../valuesInScope.ts`).

| File            | What it checks                                                                               |
| --------------- | -------------------------------------------------------------------------------------------- |
| `shape.ts`      | That it's a widget at all; it runs first, alone                                              |
| `tree.ts`       | `validateTree`, node by node: an id used twice, a block the kit hasn't got, then the rest    |
| `props.ts`      | Each prop, each binding, and each prop a component `required`                                |
| `component.ts`  | A component's own props declared well, and no `match`, `state` or `fetch`                    |
| `events.ts`     | Each event one the block has, bound to an action in scope                                    |
| `styles.ts`     | A node's `style`, its states, its `styleWhen` rules and its `bindStyle`                      |
| `state.ts`      | A widget's `state`: each a name, never `toggle`, starting as true or false, a number or text |
| `conditions.ts` | An `if`'s shape and each test in it, a node's or a variant's rule                            |
| `childSlots.ts` | Each child in a slot its parent has, of a type that slot accepts, with room for it           |
| `openPaths.ts`  | `noticingOpenPaths`: the scope a node's checked in, warning of open paths                    |
| `outOfScope.ts` | The sentence for a path a node reads that isn't in its scope                                 |
| `variants.ts`   | Each variant's id, group, rule and overrides, then the tree it draws                         |

**`shape.ts`** checks it's an object with an id and a root, each node has an id and a type, and its fields, its `vars`
and a copy's `template` are the right kinds.

**`tree.ts`** runs the files below for each node.

**`props.ts`.** Each prop must be a value its spec takes; a prop the block hasn't got is only a warning. Each binding
must be to a prop the block has.

**`component.ts`.** Each prop needs a name, a known type and an enum's options. A default and an example are its own
to give, each of its type when given (neither for an action).

**`events.ts`.** `click` goes only on a block that can be tapped. Any other event must be one the block has.

**`styles.ts`.** A node's `style` and each of its states' must be an object of style values, and a state may change
only what it may. Each `styleWhen` rule needs an `if` in scope and a `style`. Each `bindStyle` must be a path in scope
to a string or a number.

**`openPaths.ts`** notes each path read from an open source through no field it declares, each a warning
(`openPathWarning`).

**`outOfScope.ts`** gives the same sentence from props, events and conditions.

**`variants.ts`.** No id twice and no spaces in one. The group must be a name. The rule may hold sizes, and a scheme of
light or dark. An override must be of a node there is. Then it checks the tree the variant draws, saying only what's
new to it.
