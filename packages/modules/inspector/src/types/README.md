# inspector/src/types

The shapes the model shares. A **field** is what an edit sets on a node: its `props`, `bind`, `on`, a style (`style`,
or a state's: `hover`, `pressed`, `focus`), or `if`. An **edited** definition comes with the id to select after it; a
**place** is where a block is added (a parent, an index, a slot); a **position** is where a drag lands on a node
(`before`, `after` or `inside`); a **dragged item** is a node moved (`node`) or a block added (`block`, with `props`);
**field hints** are an app's own field names for a built-in block's props (`{ Repeat: { items: ['stories'] } }`).
