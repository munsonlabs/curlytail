# core/src/definitions

A definition as data. `tree.ts`: `walk` visits a tree root first, `findNode` finds a node by id. `paths.ts`: `parsePath`
splits a value path (`"!story.isRead"`) into its `!`, its source and its keys, and `readPath` walks the keys through
any refs, answering `undefined` past a missing value or at `__proto__`, `constructor` or `prototype`. `slug.ts`: `slug`
turns a name into an id, `freeId` numbers it when it's taken. All are `@curlytail/core/editing`'s.
