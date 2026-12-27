# ai/src/requests

The `./requests` entry: what the AI is asked and what its answers are held to. It has no Vue and no Node, so the
studio's prompt and a build with no studio open ask alike.

| File              | What it is                                                                                                     |
| ----------------- | -------------------------------------------------------------------------------------------------------------- |
| `asking.ts`       | `askUntilItFits`, the one loop that asks until an answer fits; `askingLabel`, what a try says                  |
| `editSchema.ts`   | `createEditSchema(kit, components)` and `createWidgetsSchema(kit, components)`, the schemas a model answers in |
| `guide.ts`        | `checkedGuide`, the app's examples for the AI's rules (`ai.guide`), each checked to be text                    |
| `look.ts`         | `lookProblems`, a look's names that aren't the kit's tokens and values that would load something               |
| `sizes.ts`        | `pixelsOf`, a size in pixels, read against the kit and an answer's look, tokens followed                       |
| `narrow.ts`       | `narrowAdvice`, a widget that leaves its text too little room at 280px                                         |
| `spacing.ts`      | `spacingAdvice`, pieces with no room between them or around them                                               |
| `coverage.ts`     | `kindField`, `coverageAdvice`, `repetitionAdvice`, `splitAdvice` and `scoreLibrary`                            |
| `newWidgets.ts`   | `newWidgetsRequest`, new widgets asked for; `basedOn` a site; `samplesToBuildFor`; `checkNewWidgets`           |
| `newLayout.ts`    | `newLayoutRequest` and `layoutFrom`; `checkNewLayout` and `checkChangedLayout`; `emptySlots`, `slotChanges`    |
| `newSample.ts`    | `sampleRequest` and `checkSample`: a sample for a widget with none, and what it's held to                      |
| `newBlock.ts`     | `blockRequest` and `checkBlock`, a block asked for and tried; `aiBlocksFiles`, the AI blocks as one extension  |
| `widgetChange.ts` | `changeRequest`, edits to the open widget asked for, a tweak of the quick model or a build of the larger one   |
| `edits.ts`        | `applyEdits(definition, edits)`, a model's edits applied all or nothing; the fields a `set` takes              |
| `nodes.ts`        | `nodesOf`, every node in a tree                                                                                |
| `plural.ts`       | `plural(count, word)`, a count said with its word: `1 widget`, `3 widgets`                                     |

- **One loop.** `askUntilItFits({ ask, check, firstStep, onStep, onRefused })` tells each try what the kit found wrong with
  the last (`{ answer, problems }`), up to `MAX_ATTEMPTS`. It tells `check` to `advise` until advice is given, never on
  the last try, and says how many tries an answer took.
- **The schemas** are JSON Schemas with only the kit's blocks, props and paths. A `set` edit names one of `NODE_FIELDS`
  or `WIDGET_FIELDS`, which `createEditSchema` allows too.
- **A follow-up** to a change carries the turn before (`turnBefore`: what was asked, what the answer did). It's said to
  the model as context only: the widget sent is still what it changes.
- **`applyEdits`** applies a model's edits, or a quick command's, in order to a copy. If one can't apply, nothing is.
- **Advice** is worked out from definitions, not drawn. It's said once, and it's never a refusal. Spacing counts
  components too, as chips and flags are what's most often drawn tight.
- **A new block** is always one file of plain JavaScript defining a web component, drawn in its shadow from the
  library's tokens (`STABLE_TOKENS`). A library loads it as any extension, with no framework to match and nothing to
  build.
- **New widgets** are admitted (`admit`) at the version the studio writes. Each is held to the kit, to the library's
  components and the answer's own, to ids no other widget has, to the order widgets are picked in, and to a sample.
- A sample needs a key no other sample has, and its widget must be the first whose match takes it.
- A new layout naming a widget or variant the library hasn't got is asked again, never trimmed, as that would leave the
  page short. A changed one keeps its id, name, match, variants and widths.
- A block's file is held as text first (`blockCodeProblems`): nothing imported, fetched or touched outside it. Then
  it's tried, and the block it exports is held (`blockSpecProblems`): one block, named `Ai…` and `ai-…`, in the AI
  blocks group, with a default for each prop.
- What a feed of samples is made of, and a spread of them to show a model, is `../feed/`'s.
