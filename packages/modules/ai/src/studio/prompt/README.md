# ai/src/studio/prompt

The prompt in the editor, about the widget open. A quick command is made at once. Anything else goes to the AI, and its
answer (edits, `applyEdits`) is held to the kit and asked again until it fits. It's applied with the editor's own
`apply`, one step to undo, then kept or discarded. Switched to new widgets, it asks for them as a library's overview
does, and adds them to the library with their samples.

| File               | What it is                                                                                            |
| ------------------ | ----------------------------------------------------------------------------------------------------- |
| `AskButton.vue`    | Ask AI, top centre, and ⌘J (“Ask for a change to this widget, or for new ones”)                       |
| `AiPrompt.vue`     | The prompt as the editor's overlay, over the open widget or over the library                          |
| `PromptBar.vue`    | pegboard's `PromptField`, with what it's about, things to ask, and the thread of answers              |
| `usePrompt.ts`     | `usePrompt`: a quick command, or the AI asked about the widget and its answer checked against the kit |
| `useGenerated.ts`  | `useGenerated`: what asking shares, `running`, `result`, `review`, `ask`, `discard` and `stop`        |
| `useNewWidgets.ts` | `useNewWidgets`: new widgets from one prompt, added to the library, kept or discarded                 |
| `useLayoutAsk.ts`  | `useLayoutAsk`: a new layout, or the one open changed, kept or discarded                              |
| `runLog.ts`        | `createRunLog`: what's been asked and how each went, step by step, as `PromptThread` draws it         |
| `quickCommands.ts` | `QUICK_COMMANDS` and `quickCommandFor`: prompts exact enough to be edits with no AI                   |
| `changes.ts`       | `compareDefinitions`, what a change did by node, and `changesSaid`, it in a line                      |

**`AskButton.vue`.** The prompt grows out of it.

**`AiPrompt.vue`** is made with `usePrompt` over the open widget, or with `useNewWidgets` over the library. It's given
the library's `workspace`, for its samples' key and feeds. The first new widget is opened. With no widget open, it asks
only for new widgets.

**`PromptBar.vue`** shows what it's about as chips, things to ask, `@` to name an element, a design attached, and what
to do with no AI connected. Under it, `PromptThread` has Keep, Discard (by whichever made it) and Try another. It
switches to asking for new widgets with `v-model:making`.

**`usePrompt.ts`.** The AI is asked with the kit, its schema and the widget. Each answer is checked against the kit
before it's applied. `discard` puts it back.

**`useGenerated.ts`.** `review` is the change waiting. `attempt` is `askUntilItFits` with the run's steps. The page is
held while it runs.

**`useNewWidgets.ts`.** New widgets are held to the kit and the library. They're added at the end, with the samples they
need and a site's look. What the kit couldn't draw is said as `missing`.

**`useLayoutAsk.ts`** adds a new layout to the library's. Given `layout` and `apply`, it changes the one open, so it
undoes. Either is held to the kit and the library.

**`quickCommands.ts`.** For example, “title 2 lines”, “hide summary” and “accent #b91c1c”.
