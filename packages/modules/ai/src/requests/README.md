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
| `plural.ts`     | `plural(count, word)`, a count said with its word: `1 widget`, `3 widgets`                                     |

- **One loop.** `askUntilItFits({ ask, check, asking, onStep, onRefused })` tells each try what the kit found wrong with
  the last (`{ answer, issues }`), up to `MAX_ATTEMPTS`.
- **The schemas** are JSON Schemas with only the kit's blocks, props and paths. A `set` edit names one of `NODE_FIELDS`
  or `WIDGET_FIELDS`, which `createEditSchema` allows too.
- **`applyEdits`** applies a model's edits, or a quick command's, in order to a copy. If one can't apply, nothing is.
- **Advice** is worked out from definitions, not drawn. It's said once, and it's never a refusal.
- A new layout naming a widget or variant the library hasn't got is refused. A changed one is held to its id, name,
  match, variants and widths.
- A sample needs a key no other sample has, and its widget must be the first whose match takes it.
- A block's file is held as text first (`blockCodeProblems`), then tried and its spec held (`blockSpecProblems`).
- What a feed of samples is made of, and a spread of them to show a model, is `../feed/`'s.
