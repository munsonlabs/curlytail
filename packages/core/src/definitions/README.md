# core/src/definitions

A definition as data. `tree.ts`: `walk` visits a tree root first, `findNode` finds a node by id, `parentOf` the node
holding it, `pathTo` the ids from the root down to it, and `clone` copies a definition to edit, through JSON, as a
Vue proxy is refused by `structuredClone`. `paths.ts`: `parsePath`
splits a value path (`"!story.isRead"`) into its `!`, its source and its keys, and `readPath` walks the keys through
any refs (told as Vue tells them, by their own mark, so reading a path needs nothing of Vue's), answering `undefined` past a missing value or at `__proto__`, `constructor` or `prototype`; `withoutNot` takes
the `!` off, and `readDataPath` reads raw data by a dotted path (`author.name`), no source in front; `parseAction` reads an `on` binding as `{ action, arg }`, a path alone being an action with no argument.
`match.ts`: tests, the one place they run. A test is a path, holding when its value is truthy; a condition,
`{ path, op, value? }`, its `op` one of `CONDITION_OPS` (`equals`, `in` a list, `includes` in a list or text,
`includesAny` of a list, `exists`: not `null` or missing; `takesList` says which take a list); or `{ any: [tests] }`
and `{ all: [tests] }`, nested. A `!` before a path negates the whole test. `ifHolds` runs one, reading each path with
the reader it's given: a node's `if` reads through the widget's sources, `conditionHolds` reads raw data as it came.
`allHold` holds when every test in a list does, or there are none; `hasTest` says whether there's a test at all. An
op it doesn't know, or a test with no path, never holds. A definition's `match` is a list of tests on the raw data,
every one of which must hold (none takes anything): it's read before a widget is drawn, so before its sources exist.
`definitionMatches` says whether one's `match` holds for some data (an index entry's too), and `matchDefinition(data, definitions)` answers the first whose `match` holds, never a component, or nothing; order is the only tie-break,
so the narrowest goes first. `shadowed.ts`: `shadowedBy` names each of a list picked by first match (a widget, a layout) that's never picked, because an earlier one's tests are all among its own, with that earlier one; `shadowedWidgets` names each definition never picked, because an earlier
one's tests are all among its own, with that earlier one; a component shadows nothing. `testProblems.ts`: what's wrong with a test, in words every check shares: `testShapeProblem` (a list alone, an `any`
and `all` together, an empty group, something that isn't a test), `singleTests` (each path or condition inside any and
all), `testPath` (a test's path, if it has one) and `conditionProblem` (an op it doesn't know, a missing value or list).
`matchProblems.ts`: `validateMatch` says what's wrong with a `match` as problems, each a sentence, never thrown,
`Condition 2 needs a value`. `scope.ts`: the
one rule for a name a path reads under (`NAME_PATTERN`, and `NAME_RULE` in words), and the names a widget reads itself,
which no source can take (`RESERVED_SOURCES`: `item`, `repeat`, `state`, `props`, `fetch`), each with why, and
`repeatPosition(index, count)`, what `repeat` reads for one item: its `index` from 0, `number` from 1, `first`, `last`
and the `count` drawn; and `STATE_TOGGLE`, `toggle`, under which `state.toggle.open` is the action that flips `open`, so no state can be called it. `styles.ts`: a node's own look. `isStyleValue` says whether a value loads nothing (a finite number, or text with no `url(`, `image-set(` or `expression(`), and `nodeStyle` answers a node's `style` with each `styleWhen` rule whose `if` holds over it, later over earlier, and each `bindStyle` property the data has a value for over those, keeping only such values, so a bound one with none keeps what's below it. `states.ts`: how a node looks while it's hovered, pressed or focused (`STATES`, with `STATE_LABELS` in words): its `hover`, `pressed` and `focus` each change only colour, depth and movement (`STATE_PROPERTIES`), so nothing around it moves; `stateStyles` answers a class for each property a state changes and a custom property for its value (`w-hover-color`, `--ws-hover-color`), and `w-stateful` when there's any, which `../theme/styles.css` draws. `variants.ts`: a
variant is a diff over the base by node id. `findVariant` finds one by id (nothing for `base`, `BASE_VARIANT`, or an id
the widget hasn't got); `variantIds` reads the ids a widget draws in, one, or one of each group's separated by spaces;
`applyVariant` answers the definition with them applied, each in the definition's order, a later one's over an
earlier's, a copy of every node they touch, the base never changed: each override's `props`, `bind`, `style`, `bindStyle`,
`hover`, `pressed` and `focus` go over the node's own (`null` takes one away), its `styleWhen` in place of the node's (`null`
takes them away), `hidden` leaves the node out (never the root), `order` sorts its children by id, the rest after, and
the variant's `vars` go over the definition's. Structure belongs to the base: an override can't add a node or move one
to another parent. `variantRules.ts`: `ruleMatches` holds when every check a rule (`when`) makes holds, and it makes at
least one: an `if` read through the widget's sources, `size`, `minWidth`, `maxWidth` on the widget's own width (none
holds before it's measured), and `scheme`, `light` or `dark`, the one it's drawn in; `matchVariant` answers, for each
`group` (those naming none a group together), the first variant in it whose rule holds, the groups' together separated
by spaces, so a size and a look can both apply. `sizes.ts`: `widthToSize` names a width `narrow` under 300, `medium` under 500, `wide` from there, and
`SIZES` lists each with its range. `slots.ts`: what a block's places take. A block's spec names its `slots`, each with what it `accepts` (block types; any
when it doesn't say) and its `max`, and `default` for where a child naming no `slot` goes, when that has rules too.
`slotNames` lists a block's named slots, never `default`; `slotAccepts` says whether a slot takes a block type;
`slotHasRoom` whether it has room for one more; `childrenBySlot` groups a container's children by the slot each goes in.
`valuesInScope.ts`: what a node can read. `valuesInScope(kit, definition, nodeId)` lists each value, `{ path, type,
group, description?, open? }`, as an editor lists them: inside a Repeat, the innermost one's `item` (typed by its list
field's `item`, or open when it says nothing of them) and its fields first, then the kit's sources' fields, a
component's `props.*` (each the type a use binds it as, an object or a list open), a widget's `state.*`, each as it starts, and `state.toggle.*` for each on-or-off one, an action, then `repeat.*`; `contextValues` lists the kit's context sources' (`open`) alone, all a page with no item reads, and `undeclaredOpenPath` says a path reads one through no field it declares. `typeIn` answers a path's type among values listed the first time it's asked; `scopeOf` answers `typeOf(path)`: a path's type there, `any` under an `open` one or an open source, `boolean` for a negated
one, or nothing when it's out of scope. `parts.ts`: `unknownProps`, the names a part sets or binds that its block hasn't got; `mapParts(kit, definition, change)`, the one walk over every part that sets a block's props, each node and
each variant's override of one (found by the node's id), `change` given each with its block's spec; a new node only where
it or a child changed, and the very definition back when nothing did. `renames.ts`: `renamedProps`, each prop a block
says it was `renamedFrom` read under its new name, set, bound or in an override (a value already under the new name
wins), each a sentence, `Badge's "text" is "label" in variant "quiet"`; a prop the block has dropped is kept, for
validation to name. `renamePart` is the one rename of a part's props and binds, by a `nameFor` that answers a new name, `null` to take one out, or nothing to leave it. `namesForBuilds(kit, definition, manifests)`: a definition as every build out there can read it, each renamed prop written under its old name while any build's manifest has the old name and not the new (a build that has the new one reads the old through `renamedFrom`), the very definition when every build has the new names. `updateToKit.ts`: Update to the kit. `updateToKit(kit, drafts, { dropUnknown })` brings a library's drafts up to the version an editor writes, read as the kit reads them, and, unless `dropUnknown` is false, takes out every prop the kit's blocks no longer have, set, bound or in a variant's override: `{ drafts, changes }`, each change the widget it's in and a sentence (`describeChange`, `Card: Button's "active" is taken out`), and the very list when nothing changed; a block the kit hasn't got is left alone. `admit.ts`: what comes from outside a studio's storage (a file, a template, one pasted in) comes in one way. `admit(kit, value, { library, check })` reads a widget that says no version as the first there was (never the newest, which it may not be), brings it up to the version an editor writes, through the format's steps and the kit's renames (the steps alone with no kit), and checks it (`validateDefinition`, with the library's components): `{ definition, changes, problems }`, none computed with `check: false`; `admitLayout` does the same for a layout (`validateLayout`, with the library's widgets). Something that isn't one at all comes back with that one problem. `read.ts`: `readDefinition(kit, definition, { to })`, a definition as this Curlytail and its kit
read it, through the format's steps (`../formats/`) then the renames: `{ definition, changes, problem? }`, one from a
newer Curlytail left as it is with its `problem`. It never changes what it's given, answers the very definition when
there's nothing to do, and is kept by kit, version and definition, so reading it again answers the same. Everything
that reads a widget reads it through it: `<Widget>`, `validateDefinition`, `loadLibrary` and the loader.
`validate.ts`: `validateDefinition(kit, definition)` answers every problem in a definition, `[]` when it draws as
written: checked as it's read, its shape, its `version` (one from a newer Curlytail refused in words that say so), its
`match`, its tree and each variant, through `validate/` (its own README).
`hasErrors` says whether any is an error, and `errorsOnly` keeps those; a warning never blocks. Two kinds are only ever
warnings, as the widget still draws: `accessibility.ts`, `accessibilityWarnings`, an Image with no `alt` (an empty one is
a choice, for decoration), an IconButton with no label of its own and an Icon tapped with none, a Button or a Link whose
words are set empty, each at its node, in the base and in each variant's tree; and `retired.ts`, a block its kit has
retired (its spec's `retired`, `true` or the type replacing it), `retiredWarnings` at each node using one, naming the
replacement by its label ("the newer Card" when it keeps the name), and `retiredUses(kit, definitions)`, each use across
a library's widgets and components with its widget's `id` and `name`, for a page listing what's left to move. `schemeColours.ts`: with a dark theme in the kit, a warning for each colour a dark theme changes (`bg`, `surface`, `text`, `muted`, `border`, `accent-contrast`) the widget or a variant without a scheme sets itself with no `light-dark()`, unless the widget's `fixedColors` says it's meant to look the same either way. `fetch.ts`: a widget's own data from URLs. Each of its `fetch` entries is a
`url` with `{{paths}}` into the data filled in, encoded (`fetchUrl`), or one the data holds, `bind: { url }`, used as it
is (`fetchSpecUrl`); only a whole http, https or data URL is fetched (`isFetchable`), again every `every` seconds, no
fewer than `MIN_EVERY` (5), through a kit's `reader` when it names one. `fetchProblems` says what's wrong with one: its
name, its URL, its `every` and a reader the kit hasn't got. `fetch` is no source a kit can name: what a widget fetches
is read under it, `fetch.scores.data`, `.loading` and `.failed`, put in scope by `valuesInScope` (a component
fetches nothing). `slug.ts`:
`slug` turns a name into an id, `freeId` numbers it when it's taken. `@curlytail/core/editing` gives an editor `findNode`, `parentOf`, `pathTo`, `clone`, `parsePath`, `readPath`, `parseAction`, `CONDITION_OPS`,
`matchDefinition`, `readDefinition`, `validateDefinition`, `hasErrors`, `valuesInScope`, `SIZES`, `widthToSize`,
`slotNames`, `slotAccepts`, `retiredUses`, and `STATES`, `STATE_LABELS` and `STATE_PROPERTIES`; the rest is core's own.
