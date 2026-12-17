# ai/src/studio/prompt

The prompt in the editor, about the widget open. A quick command is made at once; anything else goes to the AI, its
answer (edits, `applyEdits`) held to the kit and asked again until it fits, then applied with the editor's own `apply`,
one step to undo, and kept or discarded.

| File               | What it is                                                                                                                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AskButton.vue`    | Ask AI, top centre, and ⌘J: the prompt grows out of it                                                                                                                                                  |
| `AiPrompt.vue`     | The prompt as the editor's overlay, made with `usePrompt` over the open widget                                                                                                                          |
| `PromptBar.vue`    | pegboard's `PromptField` with what it's about as chips, things to ask, `@` naming an element, a design attached, what to do with no AI connected, and `PromptThread` with Keep, Discard and Try another |
| `usePrompt.ts`     | `usePrompt`: a quick command, or the AI asked with the kit, its schema and the widget, each answer checked against the kit before it's applied; `discard` puts it back                                  |
| `useGenerated.ts`  | `useGenerated`: what asking shares, `running`, `result`, the change waiting (`review`), `attempt` (`askUntilItFits` with the run's steps) and `stop`; the page held while it runs                       |
| `runLog.ts`        | `createRunLog`: what's been asked and how each went, step by step, as `PromptThread` draws it                                                                                                           |
| `quickCommands.ts` | `QUICK_COMMANDS` and `quickCommandFor`: prompts exact enough to be edits with no AI (“title 2 lines”, “hide summary”, “accent #b91c1c”)                                                                 |
| `changes.ts`       | `compareDefinitions`, what a change did by node, and `changesSaid`, it in a line                                                                                                                        |
