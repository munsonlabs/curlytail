# core/src/definitions

A definition as data. What one is, for a user: in the docs,
[Definitions](https://curlytail-docs.pages.dev/core/concepts/definitions).

| File               | What it does                                                                        |
| ------------------ | ----------------------------------------------------------------------------------- |
| `tree.ts`          | Walking a tree, finding a node, its parent and its path, and copying a definition   |
| `paths.ts`         | A value path split and read, and an `on` binding read                               |
| `isRecord.ts`      | `isRecord`: whether a value is an object of values by key, as every check reads one |
| `match.ts`         | Tests, the one place they run, and the widget a piece of data draws                 |
| `shadowed.ts`      | Each widget or layout never picked, as an earlier one always takes its data         |
| `testProblems.ts`  | What's wrong with a test, in words every check shares                               |
| `matchProblems.ts` | `validateMatch`: what's wrong with a `match`, as problems                           |
| `scope.ts`         | The rule for a name a path reads under, and the names a widget keeps for itself     |
| `styles.ts`        | A node's own look: its style, its rules and its bound style                         |
| `states.ts`        | How a node looks while it's hovered, pressed or focused                             |
| `variants.ts`      | A variant, a diff over the base by node id, found and applied                       |
| `variantRules.ts`  | Which variant a widget draws in                                                     |
| `sizes.ts`         | `widthToSize` and `SIZES`: a width named `narrow`, `medium` or `wide`               |
| `slots.ts`         | What a block's places take                                                          |
| `valuesInScope.ts` | What a node can read                                                                |
| `parts.ts`         | Every part that sets a block's props, walked once                                   |
| `renames.ts`       | A block's renamed props, read under their new names, and written for older builds   |
| `updateToKit.ts`   | Update to the kit: a library's drafts brought up to date                            |
| `fromTemplate.ts`  | A copy of a template widget or layout: where it came from, and what's changed since |
| `units.ts`         | A definition as units, one per node's or variant's prop, and back                   |
| `threeWay.ts`      | A base and two sides changed from it: what each changed, where they clash, merged   |
| `changeWords.ts`   | A change or a clash the three-way merge found, put into words                       |
| `templateMerge.ts` | An edited copy and its changed template widget, compared and merged on its base     |
| `admit.ts`         | A widget or a layout from outside a studio's storage, brought in one way            |
| `read.ts`          | `readDefinition`: a definition as this Curlytail and its kit read it                |
| `validate.ts`      | `validateDefinition`: every problem in a definition                                 |
| `accessibility.ts` | `accessibilityWarnings`: a picture or a control with no words for it                |
| `retired.ts`       | Each use of a block its kit has retired                                             |
| `schemeColours.ts` | A warning for each colour set that a dark theme would change                        |
| `fetch.ts`         | A widget's own data from URLs                                                       |
| `slug.ts`          | `slug` turns a name into an id, and `freeId` numbers it when it's taken             |

**`tree.ts`.** `walk` visits a tree root first. `findNode` finds a node by id, `parentOf` the node holding it, and
`pathTo` the ids from the root down to it. `clone` copies a definition to edit through JSON, as `structuredClone`
refuses a Vue proxy.

**`paths.ts`.**

- `parsePath` splits a value path (`"!story.isRead"`) into its `!`, its source and its keys.
- `readPath` walks the keys through any refs, told as Vue tells them by their own mark, so reading a path needs nothing
  of Vue's. It answers `undefined` past a missing value, or at `__proto__`, `constructor` or `prototype`.
- `withoutNot` takes the `!` off. `readDataPath` reads raw data by a dotted path (`author.name`), with no source in
  front.
- `parseAction` reads an `on` binding as `{ action, arg }`; a path alone is an action with no argument.

**`match.ts`.** A test is one of these:

- a path, holding when its value is truthy;
- a condition, `{ path, op, value? }`. Its `op` is one of `CONDITION_OPS`: `equals`, `in` a list, `includes` in a list
  or text, `includesAny` of a list, and `exists` (not `null` or missing). `takesList` says which take a list;
- `{ any: [tests] }` or `{ all: [tests] }`, nested.

A `!` before a path negates the whole test. `ifHolds` runs one, reading each path with the reader it's given: a node's
`if` reads through the widget's sources, and `conditionHolds` reads raw data as it came. `allHold` holds when every test
in a list does, or there are none. `hasTest` says whether there's a test at all. An op it doesn't know, or a test with
no path, never holds.

A definition's `match` is a list of tests on the raw data, every one of which must hold; none takes anything. It's read
before a widget is drawn, so before its sources exist. `definitionMatches` says whether one's `match` holds for some data
(an index entry's too). `matchDefinition(data, definitions)` answers the first whose `match` holds, never a component,
or nothing. Order is the only tie-break, so the narrowest goes first.

**`shadowed.ts`.** `shadowedBy` names each of a list picked by first match (a widget, a layout) that's never picked,
because an earlier one's tests are all among its own, with that earlier one. `shadowedWidgets` does the same for
definitions; a component shadows nothing.

**`testProblems.ts`.**

- `testShapeProblem`: a list alone, an `any` and `all` together, an empty group, or something that isn't a test.
- `singleTests`: each path or condition inside any and all.
- `testPath`: a test's path, if it has one.
- `conditionProblem`: an op it doesn't know, or a missing value or list.

**`matchProblems.ts`.** Each problem is a sentence, never thrown: `Condition 2 needs a value`.

**`scope.ts`.**

- `NAME_PATTERN` is the one rule for a name a path reads under, and `NAME_RULE` says it in words.
- `RESERVED_SOURCES` are the names a widget reads itself, which no source can take: `item`, `repeat`, `state`, `props`
  and `fetch`, each with why.
- `repeatPosition(index, count)` is what `repeat` reads for one item: its `index` from 0, `number` from 1, `first`,
  `last` and the `count` drawn.
- `STATE_TOGGLE` is `toggle`, under which `state.toggle.open` is the action that flips `open`, so no state can be
  called it.

**`styles.ts`.** `isStyleValue` says whether a value loads nothing: a finite number, or text with no `url(`,
`image-set(` or `expression(`. `nodeStyle` answers a node's `style`, with each `styleWhen` rule whose `if` holds over
it (later over earlier), and each `bindStyle` property the data has a value for over those. It keeps only such values,
so a bound one with none keeps what's below it.

**`states.ts`.** `STATES` are `hover`, `pressed` and `focus`, with `STATE_LABELS` in words. Each changes only colour,
depth and movement (`STATE_PROPERTIES`), so nothing around the node moves. `stateStyles` answers a class for each
property a state changes and a custom property for its value (`w-hover-color`, `--ws-hover-color`), and `w-stateful`
when there's any. `../theme/styles.css` draws them.

**`variants.ts`.** `findVariant` finds one by id; it finds nothing for `base` (`BASE_VARIANT`) or an id the widget
hasn't got. `variantIds` reads the ids a widget draws in: one, or one of each group's, separated by spaces.
`applyVariant` answers the definition with them applied, each in the definition's order, a later one's over an
earlier's. It copies every node they touch and never changes the base.

- Each override's `props`, `bind`, `style`, `bindStyle`, `hover`, `pressed` and `focus` go over the node's own; `null`
  takes one away.
- Its `styleWhen` goes in place of the node's; `null` takes them away.
- `hidden` leaves the node out (never the root).
- `order` sorts its children by id, the rest after.
- The variant's `vars` go over the definition's.

Structure belongs to the base: an override can't add a node or move one to another parent.

**`variantRules.ts`.** `ruleMatches` holds when every check a rule (`when`) makes holds, and it makes at least one:

- an `if`, read through the widget's sources;
- `size`, `minWidth` and `maxWidth`, on the widget's own width (none holds before it's measured);
- `scheme`, `light` or `dark`, the one it's drawn in.

`matchVariant` answers, for each `group`, the first variant in it whose rule holds; those naming no group are a group
together. The groups' answers are joined by spaces, so a size and a look can both apply.

**`sizes.ts`.** `widthToSize` names a width `narrow` under 300, `medium` under 500, and `wide` from there. `SIZES` lists
each with its range.

**`slots.ts`.** A block's spec names its `slots`, each with what it `accepts` (block types, or any when it doesn't say)
and its `max`. It names `default` for where a child naming no `slot` goes, when that has rules too.

- `slotNames` lists a block's named slots, never `default`.
- `slotAccepts` says whether a slot takes a block type.
- `slotHasRoom` says whether it has room for one more.
- `childrenBySlot` groups a container's children by the slot each goes in.

**`valuesInScope.ts`.** `valuesInScope(kit, definition, nodeId)` lists each value as an editor lists them,
`{ path, type, group, description?, open? }`, in this order:

1. inside a Repeat, the innermost one's `item` (typed by its list field's `item`, or open when it says nothing of them)
   and its fields;
2. the kit's sources' fields;
3. a component's `props.*`, each the type a use binds it as, an object or a list open;
4. a widget's `state.*`, each as it starts, and `state.toggle.*` for each on-or-off one, an action;
5. `repeat.*`.

`contextValues` lists the kit's context sources' values (`open`) alone, all a page with no item reads.
`undeclaredOpenPath` says whether a path reads an open value through no field it declares. `typeIn` answers a path's
type among values listed the first time it's asked. `scopeOf` answers `typeOf(path)`: a path's type there, `any` under
an `open` value or an open source, `boolean` for a negated one, or nothing when it's out of scope.

**`parts.ts`.** `unknownProps` names what a part sets or binds that its block hasn't got. `mapParts(kit, definition,
change)` is the one walk over every part that sets a block's props: each node, and each variant's override of one
(found by the node's id). `change` is given each with its block's spec. It makes a new node only where it or a child
changed, and answers the very definition when nothing did.

**`renames.ts`.**

- `renamedProps` reads each prop a block says it was `renamedFrom` under its new name, whether set, bound or in an
  override; a value already under the new name wins. Each is a sentence, `Badge's "text" is "label" in variant "quiet"`.
  A prop the block has dropped is kept, for validation to name.
- `renamePart` is the one rename of a part's props and binds, by a `nameFor` that answers a new name, `null` to take one
  out, or nothing to leave it.
- `namesForBuilds(kit, definition, manifests)` writes a definition as every build out there can read it. Each renamed
  prop is written under its old name while any build's manifest has the old name and not the new. A build that has the
  new name reads the old one through `renamedFrom`. It answers the very definition when every build has the new names.

**`updateToKit.ts`.** `updateToKit(kit, drafts, { dropUnknown })` brings a library's drafts up to the version an editor
writes, read as the kit reads them.

- Unless `dropUnknown` is false, it takes out every prop the kit's blocks no longer have, whether set, bound or in a
  variant's override. A block the kit hasn't got is left alone.
- It answers `{ drafts, changes }`, each change the widget it's in and a sentence (`describeChange`,
  `Card: Button's "active" is taken out`). It answers the very list when nothing changed.

**`fromTemplate.ts`.** A widget or a layout copied from its app's template keeps where it came from in its `template`:
the template's widget's or layout's `id`, a `fingerprint` of it as copied, and the copy as it was made, its `base`.

It's a field of the draft, so it goes wherever the draft does: saved, loaded, kept in the drafts' history, undone and
redone. A publication leaves it out (`createPublication`, `createLibrary`, and the releases module for a layout), so a
reader's app never gets it. Each function here takes a widget or a layout alike.

- `copyFromTemplate(widget)` copies a template widget, knowing where it came from.
- `rebaseOnTemplate(definition, widget)` makes the template's widget now the base, so the copy stops asking.
- `fingerprint` hashes a widget with its keys sorted at every level, leaving `template` out, so the same widget saved
  in another order has the same one.
- `templateUpdate(draft, template)` compares a copy with the template as a build has it now. It answers nothing for a
  widget not from the template, or one whose template widget is as it was copied. Its template widget gone, it answers
  `{ gone: true }`. Changed, it answers `{ now, edited }`: the template's widget now, and whether the draft is
  anything but its base (compared as text, never by fingerprint, so no clash ever updates an edited copy).
- `withoutTemplate` is a widget as it's published; `keepingTemplate(draft, replacement)` keeps a copy a copy when its
  live or an earlier version is put back in its place.
- `isTemplateOrigin` is the shape `validateDefinition` and `validateLayout` check a `template` against.

**`units.ts`.** `toUnits` reads a definition as units, keyed by variant, node, field and name. Each prop, binding,
action, style, state style and token is a unit of its own; a field that's whole (`if`, `when`, `order`) is one. A node's
or a variant's `id` unit says it's there. Beside them are each node's parent, each parent's children in order, and the
variants' order.

`fromUnits` puts a definition back together. Nodes are found with `tree.ts`'s `walk`. `recordsOf` gathers each node's,
variant's and override's fields back from their units, for `fromUnits` and a layout's alike (`../layouts/units.ts`). A
layout's units name its nodes in `words` (`slot "lead"`), as it has no blocks to say them.

**`threeWay.ts`.** It works on units, so it's one engine for a widget and a layout. `compareUnits` and `mergeUnits` take
the three as units; `compareThreeWay` and `mergeThreeWay` read three definitions as units first.
`compareThreeWay(base, library, template)` names what each side changed since the base:

- each node or variant `added` or `removed`;
- each one `moved`: to another parent, or out of order among those the base shares (a tie names what came up);
- each unit `changed`, in a sentence with both values (`Changed Button "go"'s "label" from "Read" to "Read on"`).

It names a clash, keyed by its unit, where:

- both changed one unit differently (`changed`);
- both moved one node or variant to different places (`moved`);
- one side took out a node the other changed, moved or put something in (`removed`). The whole subtree goes with it,
  overrides too, so it's picked once. A variant one took out and the other changed is a clash in the same way.

Changes alike on both sides aren't a clash. Each clash says each side's version in words (`template`, `library`).

`mergeThreeWay(base, library, template, picks)` applies each side's change the other didn't make differently. Each
clash goes as `picks` says, by its id; one unpicked goes this library's way. A node either side put somewhere goes after
the one before it there. An override of a node that's gone goes with it, and a variant's `order` keeps only children.

**`templateMerge.ts`.** `compareWithTemplate(kit, draft, widget)` and `mergeWithTemplate(kit, draft, widget, picks)` run
the three-way on a copy's base, the copy and its template widget now. Each is read as the kit reads it, at the version
an editor writes. A draft that isn't a copy is a programmer's mistake, and throws. `mergeWithTemplate` answers:

- `definition`, rebased on the template's widget now;
- `unpicked`, the clashes not yet picked;
- `errors`, what `validateDefinition` finds that would stop it drawing.

**`admit.ts`.** What comes from outside (a file, a template, one pasted in) comes in one way.
`admit(kit, value, { library, check })`:

- reads a widget that says no version as the first there was (never the newest, which it may not be);
- brings it up to the version an editor writes, through the format's steps and the kit's renames (the steps alone with
  no kit);
- checks it (`validateDefinition`, with the library's components).

It answers `{ definition, changes, problems }`, with no problems computed under `check: false`. `admitLayout` does the
same for a layout (`validateLayout`, with the library's widgets). Something that isn't one at all comes back with that
one problem.

**`read.ts`.** `readDefinition(kit, definition, { to })` reads through the format's steps (`../formats/`), then the
renames, and answers `{ definition, changes, problem? }`.

- One from a newer Curlytail is left as it is, with its `problem`.
- It never changes what it's given, and answers the very definition when there's nothing to do.
- It's kept by kit, version and definition, so reading it again answers the same.
- Everything that reads a widget reads it through this: `<Widget>`, `validateDefinition`, `loadLibrary` and the loader.

**`validate.ts`.** `validateDefinition(kit, definition)` answers `[]` when the definition draws as written. It checks
the definition as it's read: its shape, its `version` (one from a newer Curlytail is refused in words that say so), its
`match`, its tree and each variant, through `validate/` (its own README).

`hasErrors` says whether any problem is an error, and `errorsOnly` keeps those. A warning never blocks. Two kinds are
only ever warnings, as the widget still draws: accessibility and retired blocks.

**`accessibility.ts`.** `accessibilityWarnings` warns, at each node, in the base and in each variant's tree, of:

- an Image with no `alt` (an empty one is a choice, for decoration);
- an IconButton with no label of its own, and an Icon tapped with none;
- a Button or a Link whose words are set empty.

**`retired.ts`.** A block is retired by its spec's `retired`: `true`, or the type replacing it. `retiredWarnings` warns
at each node using one, naming the replacement by its label ("the newer Card" when it keeps the name).
`retiredUses(kit, definitions)` lists each use across a library's widgets and components, with its widget's `id` and
`name`, for a page listing what's left to move.

**`schemeColours.ts`.** With a dark theme in the kit, it warns of each colour a dark theme changes (`bg`, `surface`,
`text`, `muted`, `border`, `accent-contrast`) that the widget, or a variant without a scheme, sets itself with no
`light-dark()`. It doesn't when the widget's `fixedColors` says it's meant to look the same either way.

**`fetch.ts`.** Each of a widget's `fetch` entries is a URL:

- a `url` with `{{paths}}` into the data filled in, encoded (`fetchUrl`);
- or one the data holds, `bind: { url }`, used as it is (`fetchSpecUrl`).

Only a whole http, https or data URL is fetched (`isFetchable`). It's fetched again every `every` seconds, no fewer than
`MIN_EVERY` (5), through a kit's `reader` when it names one. `fetchProblems` says what's wrong with one: its name, its
URL, its `every`, or a reader the kit hasn't got, each problem naming it in its `fetch`.

`fetch` is no source a kit can name. What a widget fetches is read under it, as `fetch.scores.data`, `.loading` and
`.failed`, put in scope by `valuesInScope`. A component fetches nothing.

`@curlytail/core/editing` gives an editor `findNode`, `parentOf`, `pathTo`, `clone`, `parsePath`, `readPath`,
`parseAction`, `CONDITION_OPS`, `matchDefinition`, `readDefinition`, `validateDefinition`, `hasErrors`, `valuesInScope`,
`SIZES`, `widthToSize`, `slotNames`, `slotAccepts`, `retiredUses`, and `STATES`, `STATE_LABELS` and
`STATE_PROPERTIES`.

It gives a template's copy `copyFromTemplate`, `fingerprint`, `templateUpdate`, `withoutTemplate`, `keepingTemplate`,
`rebaseOnTemplate`, `compareWithTemplate` and `mergeWithTemplate`. The rest is core's own.
