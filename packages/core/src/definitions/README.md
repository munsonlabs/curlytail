# core/src/definitions

A definition as data. `tree.ts`: `walk` visits a tree root first, `findNode` finds a node by id. `paths.ts`: `parsePath`
splits a value path (`"!story.isRead"`) into its `!`, its source and its keys, and `readPath` walks the keys through
any refs, answering `undefined` past a missing value or at `__proto__`, `constructor` or `prototype`; `parseAction` reads an `on` binding as `{ action, arg }`, a path alone being an action with no argument. `scope.ts`: the
one rule for a name a path reads under (`NAME_PATTERN`, and `NAME_RULE` in words), and the names a widget reads itself,
which no source can take (`RESERVED_SOURCES`: `item`, `repeat`, `state`, `props`, `fetch`), each with why. `slug.ts`:
`slug` turns a name into an id, `freeId` numbers it when it's taken. All but `scope.ts` are `@curlytail/core/editing`'s.
