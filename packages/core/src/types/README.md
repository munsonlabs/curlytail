# core/src/types

The shapes every part of core shares. A **definition** is a widget as JSON: its `version` (the shape it's written in, 2), an `id`, its `match` (the tests its data must pass for it to be picked) and a `root` **node**, each node a
`type`, its `props`, its `bind` (a prop to the value path it reads) and, for a container, its `children`, and its `on`: `click`, the action a tap runs, a path (`"actions.open"`) or `{ action, arg }`; its `slot`, the place in its parent it goes; and its `if`, the **test** that says when it's drawn: a path, a **condition** (`{ path, op, value? }`), or `{ any }` or `{ all }` of tests. A definition's **variants** are its other looks: each an `id`, a **rule** (`when`: an `if`, a list of `size`s, a `minWidth`, a `maxWidth`) and its **overrides** by node id (`hidden`, `order` of its children's ids, `props` and `bind` over the node's own, `null` taking one away). A **size** is `narrow`, `medium` or `wide`, each a range of widths. A **block**
is what draws a node of its type: its spec (whether it holds children, whether it `repeats` them once per item, its named `slots`, each a **slot rule**: what it `accepts` and its `max`, its
props with their defaults and what a binding to each `accepts`) and its `component`. **Locals** are the values a node
reads before the kit's sources (a Repeat's `item`, and its `repeat`, a **repeat position**). A **kit** is an app's sources and blocks, and two hooks: `guard`, asked before every action with what's about to run, and `track`, told of each action (`blocked` or not) and of each widget coming into view. A **source** is what bindings read under its `id`
(`story.title`), its `fields` typed, its values from `setup({ data, index, context })` or from `use`, a composable.
A **problem** is what's wrong with something a person wrote, as a sentence in its `message`, with the `nodeId` and
`variant` it's at when it has them; it's an error unless its `severity` is `warning`.
`vite-env.d.ts` lets TypeScript read `.vue` imports, a block's `spec` included.
