# core/src/definitions

A definition as data: its tree, paths, tests, variants and templates, and what's wrong with it. For a user:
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
| `templateMerge.ts` | An edited copy and its changed template widget, compared and merged on its base     |
| `admit.ts`         | A widget or a layout from outside a studio's storage, brought in one way            |
| `read.ts`          | `readDefinition`: a definition as this Curlytail and its kit read it                |
| `validate.ts`      | `validateDefinition`: every problem in a definition                                 |
| `accessibility.ts` | `accessibilityWarnings`: a picture or a control with no words for it                |
| `retired.ts`       | Each use of a block its kit has retired                                             |
| `schemeColours.ts` | A warning for each colour set that a dark theme would change                        |
| `fetch.ts`         | A widget's own data from URLs                                                       |
| `slug.ts`          | `slug` turns a name into an id, and `freeId` numbers it when it's taken             |

## Changing it

- **Everything reads a widget through `readDefinition`** (`read.ts`): `<Widget>`, validation, `loadLibrary` and the
  loader. It brings it up through the format's steps and the kit's renames, never changes what it's given, and is kept
  by kit, version and definition. One from a newer Curlytail is left as it is, with its `problem`.
- `admit.ts` is the one way in for what comes from outside. A widget that says no version is read as the first there
  was, never the newest.
- **Tests run in one place**, `match.ts`. An op it doesn't know, or a test with no path, never holds. A `match` is read
  before a widget is drawn, so before its sources exist: it reads raw data. Order is the only tie-break.
- `readPath` reads through refs by Vue's own mark, so it needs nothing of Vue, and answers `undefined` at
  `__proto__`, `constructor` or `prototype`. `clone` copies through JSON, as `structuredClone` refuses a Vue proxy.
- `isStyleValue` keeps only values that load nothing: no `url(`, `image-set(` or `expression(`.
- A state (`hover`, `pressed`, `focus`) changes only colour, depth and movement, so nothing around the node moves.
- **Structure belongs to the base.** A variant's override can't add a node or move one to another parent, and
  `applyVariant` copies every node it touches, never changing the base.
- `mapParts` is the one walk over every part that sets a block's props, each node and each variant's override. It
  answers the very definition when nothing changed, as `updateToKit` does.
- **A template copy's `template`** goes wherever the draft does (saved, undone, kept in history), and a publication
  leaves it out, so a reader's app never gets it. `fingerprint` sorts keys at every level. Whether a copy is edited is
  compared as text, never by fingerprint, so no clash ever updates an edited copy.
- `threeWay.ts` works on units (`units.ts`), so one engine compares and merges a widget and a layout
  (`../layouts/units.ts`). A clash unpicked goes the library's way. A draft that isn't a copy is a programmer's
  mistake, and `templateMerge.ts` throws.
- Every problem is a sentence, never thrown. A warning never blocks: accessibility and retired blocks are only ever
  warnings, as the widget still draws. The checks themselves are in `validate/`.
- `fetch` is no source a kit can name. A widget's fetches are read under it, put in scope by `valuesInScope`. Only a
  whole http, https or data URL is fetched, no more often than `MIN_EVERY` seconds. A component fetches nothing.
- What `@curlytail/core/editing` exports of these is on its
  [API page](https://curlytail-docs.pages.dev/core/api/editing); the rest is core's own.
