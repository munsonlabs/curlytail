# core/src/types

The shapes every part of core shares. A **definition** is a widget as JSON: an `id` and a `root` **node**, each node a
`type`, its `props`, its `bind` (a prop to the value path it reads) and, for a container, its `children`. **Values** are
what paths read, by source (`{ story: { title } }`). A **block** is what draws a node of its type: its spec (whether
it holds children, its props with their defaults) and its `component`. A **kit** is an app's sources and blocks; a
**source** is what bindings read under its `id`, its `fields` typed, its values from `setup`. `vite-env.d.ts` lets
TypeScript read `.vue` imports, a block's `spec` included.
