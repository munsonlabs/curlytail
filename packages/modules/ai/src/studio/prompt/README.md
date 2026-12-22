# ai/src/studio/prompt

The prompt in the editor, about the widget open. A quick command is made at once. Anything else goes to the AI, and its
answer (edits, `applyEdits`) is held to the kit and asked again until it fits. It's applied with the editor's own
`apply`, one step to undo, then kept or discarded. Switched to new widgets, it asks for them as a library's overview
does, and adds them to the library with their samples.

| File                 | What it is                                                                                                  |
| -------------------- | ----------------------------------------------------------------------------------------------------------- |
| `AskButton.vue`      | Ask AI, top centre, and ⌘J (“Ask for a change to this widget, or for new ones”)                             |
| `AiPrompt.vue`       | The prompt as the editor's overlay, over the open widget or over the library                                |
| `PromptBar.vue`      | pegboard's `PromptField`: what it's about, things to ask, and the thread with Keep, Discard and Try another |
| `useWidgetChange.ts` | `useWidgetChange`: a quick command, or the AI asked about the widget and its answer checked against the kit |
| `useGenerated.ts`    | `useGenerated`: what asking shares, `running`, `result`, `review`, `ask`, `discard` and `stop`              |
| `useNewWidgets.ts`   | `useNewWidgets`: new widgets from one prompt, added to the library, kept or discarded                       |
| `useLayoutAsk.ts`    | `useLayoutAsk`: a new layout, or the one open changed, kept or discarded                                    |
| `runLog.ts`          | `createRunLog`: what's been asked and how each went, step by step, as `PromptThread` draws it               |
| `quickCommands.ts`   | `QUICK_COMMANDS` and `quickCommandFor`: prompts exact enough to be edits with no AI                         |
| `changes.ts`         | `compareDefinitions`, what a change did by node, and `changesSaid`, it in a line                            |

- Each answer is checked against the kit before it's applied, and `discard` puts it back. `ask` is
  `askUntilItFits` with the run's steps, and the page is held while it runs.
- An ask stops when its page goes, and lets the page go. A change stops when another widget is opened, so its answer
  never lands on that one.
- With no widget open, it asks only for new widgets. They're added at the end, with the samples they need and a site's
  look, and what the kit couldn't draw is said as `missing`. The first of them is opened.
- `useLayoutAsk`, given `layout` and `apply`, changes the one open, so it undoes.
