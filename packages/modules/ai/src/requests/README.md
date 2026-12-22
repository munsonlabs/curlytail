# ai/src/requests

The `./requests` entry: what the AI is asked and what its answers are held to. It has no Vue and no Node, so the
studio's prompt and a build with no studio open ask alike.

| File            | What it is                                                                                                     |
| --------------- | -------------------------------------------------------------------------------------------------------------- |
| `asking.ts`     | `askUntilItFits`, the one loop that asks until an answer fits; `askingLabel`, what a try says                  |
| `editSchema.ts` | `createEditSchema(kit, components)` and `createWidgetsSchema(kit, components)`, the schemas a model answers in |
| `guide.ts`      | `checkedGuide`, the app's examples for the AI's rules (`ai.guide`), each checked to be text                    |
| `sizes.ts`      | `pixelsOf`, a size in pixels, read against the kit and an answer's look, tokens followed                       |
| `narrow.ts`     | `narrowAdvice`, a widget that leaves its text too little room at 280px                                         |
| `spacing.ts`    | `spacingAdvice`, pieces with no room between them or around them                                               |
| `coverage.ts`   | `kindField`, `coverageAdvice`, `repetitionAdvice`, `splitAdvice` and `scoreLibrary`                            |
| `newWidgets.ts` | `newWidgetsRequest`, new widgets asked for; `basedOn` a site; `samplesToBuildFor`; `checkNewWidgets`           |
| `newLayout.ts`  | `newLayoutRequest` and `layoutFrom`; `checkNewLayout` and `checkChangedLayout`; `emptySlots`, `slotChanges`    |
| `newSample.ts`  | `askForSample`, a sample for a widget with none, asked for until one fits                                      |
| `newBlock.ts`   | `askForBlock`, a block asked for until one works; `aiBlocksFiles`, a library's AI blocks as one extension      |
| `edits.ts`      | `applyEdits(definition, edits)`, a model's edits applied all or nothing; the fields a `set` takes              |
| `nodes.ts`      | `nodesOf`, every node in a tree                                                                                |
| `isRecord.ts`   | `isRecord`, a value that's an object and not a list                                                            |
| `plural.ts`     | `plural(count, word)`, a count said with its word: `1 widget`, `3 widgets`                                     |

**`asking.ts`.** `askUntilItFits({ ask, check, asking, onStep, onRefused })` tells each try what the kit found wrong with
the last (`{ answer, issues }`). Each try is said as a step (or to `onRefused`), up to `MAX_ATTEMPTS`.

**`editSchema.ts`.** The schemas are JSON Schemas, one for a list of edits and one for whole widgets. Each has only the
kit's blocks, props and paths.

**`guide.ts`.** A guide that isn't text by name throws a `[curlytail]` sentence.

**The advice.**

- `narrowAdvice` is a widget whose row sets a fixed-width piece beside text, leaving the text too little room at 280px,
  with no narrow variant to rearrange it.
- `spacingAdvice` is pieces touching with no gap, something over a picture flush against its edge, or a label whose
  words touch its sides.
- In `coverage.ts`, `kindField` is the field that says what a sample is. `coverageAdvice` is the samples nothing draws,
  `repetitionAdvice` is pieces worth a component, and `splitAdvice` is a part drawn twice. `scoreLibrary` scores a
  library.

**`newWidgets.ts`.** `newWidgetsRequest` sends the kit and its schema, a spread of the samples, and the library. It sends
the site the prompt names too, with its feed and the app's layouts. `checkNewWidgets` admits an answer at the version the
studio writes. It holds it to the kit, the library's ids, the order widgets are picked in and the samples, then advises
once. Given the icon set's `iconNames`, it also says which icons the set hasn't got.

**`newLayout.ts`.** `checkNewLayout` holds an answer to the kit. It refuses a slot naming a widget or variant the library
hasn't got. `checkChangedLayout` holds a changed layout to its id, name, match, variants and widths.

**`newSample.ts`.** `sampleRequest` sends the kit, the widget, the library's widgets by id, name and match, and a spread
of the samples. `checkSample` wants one record, with a key no other sample has, and the widget must be the first whose
match takes it.

**`newBlock.ts`.** `askForBlock` holds the block's file as text to a web component's rules (`blockCodeProblems`). Then
it's tried, and its spec is held (`blockSpecProblems`).

**`edits.ts`.** `applyEdits` takes a model's edits, or a quick command's, and applies them in order to a copy. If one
can't apply, nothing is, and its issue is said. A `set` names one of `NODE_FIELDS` or `WIDGET_FIELDS`, which
`createEditSchema` allows too.

Advice (`narrowAdvice`, `spacingAdvice`, `coverageAdvice`…) is worked out from definitions, not drawn. It's said once,
and it's never a refusal. What a feed of samples is made of, and a spread of them to show a model, is
`@munsonlabs/feedshape`'s. Asking until an answer passes is `@munsonlabs/ghostwriter/asking`'s, which `askUntilItFits`
gives Curlytail's tries and words.
