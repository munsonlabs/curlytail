# ai/src/requests

The `./requests` entry: what the AI is asked and what its answers are held to, with no Vue and no Node, so the
studio's prompt and a build with no studio open ask alike.

| File            | What it is                                                                                                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `asking.ts`     | `askUntilItFits({ ask, check, asking, onStep })`, the one loop: each try told what the kit found wrong with the last (`{ answer, issues }`), said as a step, up to `MAX_ATTEMPTS`; `askingLabel`, a try said |
| `editSchema.ts` | `createEditSchema(kit, components)` and `createWidgetsSchema(kit, components)`: JSON Schemas for a model's answer, a list of edits or of whole widgets, with only the kit's blocks, props and paths          |
| `guide.ts`      | `checkedGuide`, the app's examples for the AI's rules (`ai.guide`), each text, or a `[curlytail]` throw                                                                                                      |
| `sizes.ts`      | `pixelsOf`, a size in pixels read against the kit and an answer's look, tokens followed                                                                                                                      |
| `narrow.ts`     | `narrowAdvice`, a widget whose row sets a fixed-width piece beside text that leaves it too little room at 280px, with no narrow variant rearranging it                                                       |
| `spacing.ts`    | `spacingAdvice`, pieces touching with no gap, something over a picture flush against its edge, a label whose words touch its sides                                                                           |
| `coverage.ts`   | `kindField`, the field that says what a sample is; `coverageAdvice`, the samples nothing draws; `repetitionAdvice`, pieces worth a component; `splitAdvice`, a part drawn twice; `scoreLibrary`              |
| `nodes.ts`      | `nodesOf`, every node in a tree                                                                                                                                                                              |

Advice (`narrowAdvice`, `spacingAdvice`, `coverageAdvice`…) is worked out from definitions, not drawn: it's said once,
never a refusal. What a feed of samples is made of, and a spread of them to show a model, is `@munsonlabs/feedshape`'s;
asking until an answer passes is `@munsonlabs/ghostwriter/asking`'s, which `askUntilItFits` gives Curlytail's tries and
words.
