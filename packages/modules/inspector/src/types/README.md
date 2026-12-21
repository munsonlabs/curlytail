# inspector/src/types

The shapes the model shares.

- A **field** is what an edit sets on a node: its `props`, `bind`, `on`, a style (`style`, or a state's: `hover`,
  `pressed`, `focus`), or `if`.
- An **edited** definition comes with the id to select after it.
- A **place** is where a block is added: a parent, an index and a slot.
- A **position** is where a drag lands on a node: `before`, `after` or `inside`.
- A **dragged item** is a node moved (`node`) or a block added (`block`, with `props`).
- **Field hints** are an app's own field names for a built-in block's props (`{ Repeat: { items: ['stories'] } }`).
- A **canvas key** is a key the canvas hears while something's selected: the action it runs, and its label in the `?`
  list.
