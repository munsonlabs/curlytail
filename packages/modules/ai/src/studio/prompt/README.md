# ai/src/studio/prompt

The prompt in the editor, about the widget open. A quick command is made at once. Anything else goes to the AI, and its
answer (edits, `applyEdits`) is held to the kit and asked again until it fits. It's applied with the editor's own
`apply`, one step to undo, then kept or discarded. Switched to new widgets, it asks for them as a library's overview
does, and adds them to the library with their samples.

| File                 | What it is                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------- |
| `AskButton.vue`      | Ask AI, top centre, and ⌘J (“Ask for a change to this widget, or for new ones”)                               |
| `AiPrompt.vue`       | The prompt as the editor's overlay, over the open widget or over the library                                  |
| `editorAsks.ts`      | `useEditorAsks`: all that's asked in one editor, in one thread; `editorAsksOf`, them for its other parts      |
| `PromptBar.vue`      | pegboard's `PromptField`: what it's about, things to ask, and `AskThread` under it                            |
| `useWidgetChange.ts` | `useWidgetChange`: a quick command, or the AI asked about the widget; a change waiting flips before and after |
| `useGenerated.ts`    | `useGenerated`, the one loop every place asks with: `ask`, `stop`, `keep`, `discard` and `tryAnother`         |
| `useNewWidgets.ts`   | `useNewWidgets`: new widgets from one prompt, added to the library, kept or discarded                         |
| `useLayoutAsk.ts`    | `useLayoutAsk`: a new layout, or the one open changed, kept or discarded                                      |
| `runLog.ts`          | `createRunLog`: what's been asked and how each went, step by step, as `PromptThread` draws it                 |
| `quickCommands.ts`   | `QUICK_COMMANDS` and `quickCommandFor`: prompts exact enough to be edits with no AI                           |
| `changes.ts`         | `compareDefinitions`, what a change did by node, and `changesSaid`, it in a line                              |

- Each answer is checked against the kit before it's applied, and `discard` puts it back. `ask` is
  `askUntilItFits` with the run's steps, and the page is held while it runs. It says whether it went, so a prompt
  that didn't is given back.
- **One editor, one thread.** The prompt makes the editor's asks (`useEditorAsks`), so a change, new widgets and Match
  a website share a log. Match a website finds them with `editorAsksOf`, and what it asked outlives the Theme tab.
- The prompt says how far it covers the canvas (`coveredTop`), so the widget is drawn below it.
- **Reviewed before it's kept.** A change waiting flips to before and after (`showing`, `flip`), drawn with no undo step,
  and what it added or changed is marked on the canvas. While anything waits, the editor's edits wait too
  (`guardEdits`): the prompt opens saying so. Other widgets open only while no change to the open one waits.
- An ask stops when its page goes, and lets the page go. A change stops when another widget is opened, so its answer
  never lands on that one.
- With no widget open, it asks only for new widgets. They're added at the end, with the samples they need and a site's
  look, and what the kit couldn't draw is said as `missing`. The first of them is opened.
- `useLayoutAsk`, given `layout` and `apply`, changes the one open, so it undoes.
