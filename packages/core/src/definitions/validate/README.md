# core/src/definitions/validate

The checks `validateDefinition` (`../validate.ts`) runs, each a file. None throws: each answers problems, sentences at
the node (and variant) they're about. What a node reads is checked against its scope (`../valuesInScope.ts`).

| File            | What it checks                                                                                                                                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shape.ts`      | That it's a widget at all: an object with an id and a root, each node an id and a type, its fields and its `vars` the right kinds; first, alone                                                                        |
| `tree.ts`       | `validateTree`, node by node: an id used twice, a block the kit hasn't got, then the files below                                                                                                                       |
| `props.ts`      | Each prop a value its spec takes (one the block hasn't got only a warning), each binding a prop the block has, each prop a component `required`                                                                        |
| `component.ts`  | A component's own props declared well (a name, a known type, an enum's options, a default and an example of its type, neither for an action), and no `match`, `state` or `fetch`                                       |
| `events.ts`     | `click` only on a block that can be tapped, any other event only one the block has, each bound to an action in scope                                                                                                   |
| `styles.ts`     | A node's `style` and its states' each an object of style values, a state changing only what it may, each `styleWhen` rule an `if` in scope and a `style`, and each `bindStyle` a path in scope to a string or a number |
| `state.ts`      | A widget's `state`: each a name, never `toggle`, starting as true or false, a number or text                                                                                                                           |
| `conditions.ts` | An `if`'s shape and each test in it, a node's or a variant's rule                                                                                                                                                      |
| `childSlots.ts` | Each child in a slot its parent has, of a type that slot accepts, with room for it                                                                                                                                     |
| `openPaths.ts`  | `noticingOpenPaths`: the scope a node's checked in, noting each path read from an open source through no field it declares, each a warning (`openPathWarning`)                                                         |
| `outOfScope.ts` | The sentence for a path a node reads that isn't in its scope, the same from props, events and conditions                                                                                                               |
| `variants.ts`   | Each variant's id (none twice, no spaces), its group (a name), its rule (sizes, a scheme of light or dark) and its overrides (of a node there is), then the tree it draws, saying only what's new to it                |
