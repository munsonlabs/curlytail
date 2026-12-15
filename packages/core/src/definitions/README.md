# core/src/definitions

A definition as data. `tree.ts`: `walk` visits a tree root first, `findNode` finds a node by id. `paths.ts`: `parsePath`
splits a value path (`"!story.isRead"`) into its `!`, its source and its keys, and `readPath` walks the keys through
any refs, answering `undefined` past a missing value or at `__proto__`, `constructor` or `prototype`; `withoutNot` takes
the `!` off, and `readDataPath` reads raw data by a dotted path (`author.name`), no source in front; `parseAction` reads an `on` binding as `{ action, arg }`, a path alone being an action with no argument.
`match.ts`: tests, the one place they run. A test is a path, holding when its value is truthy; a condition,
`{ path, op, value? }`, its `op` one of `CONDITION_OPS` (`equals`, `in` a list, `includes` in a list or text,
`includesAny` of a list, `exists`: not `null` or missing; `takesList` says which take a list); or `{ any: [tests] }`
and `{ all: [tests] }`, nested. A `!` before a path negates the whole test. `ifHolds` runs one, reading each path with
the reader it's given: a node's `if` reads through the widget's sources, `conditionHolds` reads raw data as it came.
`allHold` holds when every test in a list does, or there are none; `hasTest` says whether there's a test at all. An
op it doesn't know, or a test with no path, never holds. `scope.ts`: the
one rule for a name a path reads under (`NAME_PATTERN`, and `NAME_RULE` in words), and the names a widget reads itself,
which no source can take (`RESERVED_SOURCES`: `item`, `repeat`, `state`, `props`, `fetch`), each with why. `slug.ts`:
`slug` turns a name into an id, `freeId` numbers it when it's taken. `@curlytail/core/editing` gives an editor `walk`, `findNode`, `parsePath`, `readPath`,
`parseAction`, `CONDITION_OPS`, `takesList`, `hasTest`, `conditionHolds`, `slug` and `freeId`.
