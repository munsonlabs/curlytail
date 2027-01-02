# core/src/definitions

A definition as data: its tree, paths, tests, variants and templates, and what's wrong with it. For a user:
[Definitions](https://curlytail-docs.pages.dev/core/concepts/definitions).

| File                | What it does                                                                                    |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| `tree.ts`           | Walking a tree, finding a node, its parent and its path, and copying a definition               |
| `paths.ts`          | A value path split and read, and an `on` binding read                                           |
| `isRecord.ts`       | `isRecord`: whether a value is an object of values by key, as every check reads one             |
| `isFilledString.ts` | `isFilledString`: whether a value is a string with something in it, as an id or a path must be  |
| `match.ts`          | Tests, the one place they run, and the widget a piece of data draws                             |
| `shadowed.ts`       | Each widget or layout never picked, as an earlier one always takes its data                     |
| `names.ts`          | The rule for a name, and the names a widget keeps for itself                                    |
| `styles.ts`         | A node's own look: its style, its rules and its bound style                                     |
| `states.ts`         | Hover, pressed and focus: how a node looks while it's touched, not a widget's `state`           |
| `variants.ts`       | A variant, a diff over the base by node id, found and applied                                   |
| `variantRules.ts`   | Which variant a widget draws in                                                                 |
| `sizes.ts`          | `widthToSize` and `SIZES`: a width named `narrow`, `medium` or `wide`                           |
| `slots.ts`          | What a block's places take                                                                      |
| `valuesInScope.ts`  | What a node can read                                                                            |
| `repeatPosition.ts` | `repeatPosition`, where a Repeat's item sits, and `REPEAT_FIELDS`, the same typed for an editor |
| `parts.ts`          | Every part that sets a block's props, walked once                                               |
| `renames.ts`        | A block's renamed props, read under their new names, and written for older builds               |
| `updateToKit.ts`    | Update to the kit: a library's drafts brought up to date                                        |
| `admit.ts`          | A widget or a layout from outside a studio's storage, brought in one way                        |
| `read.ts`           | `readDefinition`: a definition as this Curlytail and its kit read it                            |
| `validate.ts`       | `validateDefinition`: every problem in a definition, from the checks in `validate/`             |
| `validate/`         | The checks `validateDefinition` runs, a file each                                               |
| `template/`         | A copy of a template widget or layout, compared and merged with its changed template            |
| `retired.ts`        | Each use of a block its kit has retired                                                         |
| `fetch.ts`          | A widget's own data from URLs: each address filled in, and whether it can be fetched            |
| `slug.ts`           | `slug` turns a name into an id, and `freeId` numbers it when it's taken                         |

## Changing it

- **Everything reads a widget through `readDefinition`** (`read.ts`): `<Widget>`, validation and the loader. It brings
  it up through the format's steps and the kit's renames, never changes what it's given, and is kept by kit, version
  and definition. One from a newer Curlytail is left as it is, with its `problem`.
- `admit.ts` is the one way in for what comes from outside. A widget that says no version is read as the first there
  was, never the newest.
- **Tests run in one place**, `match.ts`. An op it doesn't know, or a test with no path, never holds. A `match` is read
  before a widget is drawn, so before its sources exist: it reads raw data. Order is the only tie-break.
- `readPath` reads through refs by Vue's own mark, so it needs nothing of Vue, and answers `undefined` at
  `__proto__`, `constructor` or `prototype`. `clone` copies through JSON, as `structuredClone` refuses a Vue proxy.
- `isStyleValue` keeps only values that load nothing: no `url(`, `image-set(`, `expression(` or backslash, which can
  spell one as a CSS escape. `widgetVars` (`theme/tokens.ts`) holds the vars of a widget, a variant, a component and a
  library to it too.
- Hover, pressed and focus change only color, depth and movement, so nothing around the node moves.
- **Structure belongs to the base.** A variant's override can't add a node or move one to another parent, and
  `applyVariant` copies every node it touches, never changing the base.
- `mapParts` is the one walk over every part that sets a block's props, each node and each variant's override. It
  answers the very definition when nothing changed, as `updateToKit` does.
- Every problem is a sentence, never thrown. The checks themselves are in `validate/`.
- `fetch` is no source a kit can name. A widget's fetches are read under it, put in scope by `valuesInScope`. Only a
  whole http, https or data URL is fetched, no more often than `MIN_REFRESH_SECONDS` seconds. A component fetches nothing.
- What `@curlytail/core/editing` exports of these is on its
  [API page](https://curlytail-docs.pages.dev/core/api/editing); the rest is core's own.
