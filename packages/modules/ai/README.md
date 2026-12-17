# @curlytail/ai

The AI, a module of the studio: widgets, layouts, a site's look and blocks of a library's own asked for in words, each
answer held to the kit before it's kept, and asked again until it fits. Leave it out and everything is made by hand.

## Entries

| Entry        | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `./requests` | No Vue, no Node: what the AI is asked and its answers held to. `askUntilItFits`, the one loop the studio and a build ask with, `MAX_ATTEMPTS` tries each told what was wrong; `createEditSchema` and `createWidgetsSchema`, a model's answer with only the kit's blocks and props; `checkedGuide`, the app's examples for the rules (`ai.guide`); and advice said once of an answer that's otherwise right: `narrowAdvice`, `spacingAdvice`, `coverageAdvice`, `repetitionAdvice`, `splitAdvice`, with `kindField`, `pixelsOf` and `scoreLibrary` |

## Asking and checking

A model is asked with the kit described (`describeKit`, from `@curlytail/sdk/checks`) and a JSON Schema made from it,
which lists only the kit's blocks, each with only its own props, and binds only to the kit's sources and the paths
every widget reads (`item`, `repeat`, `state`, `props`). The schema narrows what comes back but can't hold it to
everything (a component made in the same answer, a slot's rules, a prop's value), so an answer is checked by the kit's
own checks too, and one that fails is asked again, told what was wrong, up to three times (`askUntilItFits`). The
studio's prompt and a build with no studio open use the same loop and checks, so an answer gets the same tries wherever
it's asked for.
