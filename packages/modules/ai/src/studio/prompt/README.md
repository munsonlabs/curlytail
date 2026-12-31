# ai/src/studio/prompt

The prompt in the editor, about the widget open. A quick command is made at once. Anything else goes to the AI, and its
answer (edits, `applyEdits`) is held to the kit and asked again until it fits. It's applied with the editor's own
`apply`, one step to undo, then kept or discarded. Switched to new widgets, it asks for them as a library's overview
does, and adds them to the library with their samples.

| File                 | What it is                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------- |
| `AskButton.vue`      | Ask AI, first in the bottom bar, and ⌘J (“Ask for a change to this widget, or for new ones”)                  |
| `AiPrompt.vue`       | The prompt, the editor's `bottom` part over its bottom bar, about the open widget or the library              |
| `editorAsks.ts`      | `useEditorAsks`: all that's asked in one editor, in one thread; `editorAsksOf`, them for its other parts      |
| `PromptBar.vue`      | pegboard's `PromptField`: what it's about, things to ask, a picture to copy, and `AskThread` under it         |
| `attachedPicture.ts` | `readPicture`: an image file, chosen, pasted or dropped, read as a picture for the model                      |
| `useWidgetChange.ts` | `useWidgetChange`: a quick command, or the AI asked about the widget; a change waiting flips before and after |
| `useGenerated.ts`    | `useGenerated`, the one loop every place asks with: `ask`, `stop`, `keep`, `discard` and `tryAnother`         |
| `useNewWidgets.ts`   | `useNewWidgets`: new widgets from one prompt, added to the library, kept or discarded                         |
| `useLayoutAsk.ts`    | `useLayoutAsk`: a new layout, or the one open changed, kept or discarded                                      |
| `runLog.ts`          | `createRunLog`: what's been asked and how each went, step by step, as `PromptThread` draws it                 |
| `quickCommands.ts`   | `QUICK_COMMANDS` and `quickCommandFor`: prompts exact enough to be edits with no AI                           |
| `refinements.ts`     | `refinementsFor`: the follow-ups in a click under a change (Simpler, More space, Match the theme, Bolder)     |
| `changes.ts`         | `compareDefinitions`, what a change did by node, and `changesSaid`, it in a line with up to four ids each     |

- Each answer is checked against the kit before it's applied, and `discard` puts it back. `ask` is
  `askUntilItFits` with the run's steps, and the page is held while it runs. It says whether it went, so a prompt
  that didn't is given back.
- **One editor, one thread.** The prompt makes the editor's asks (`useEditorAsks`), so a change, new widgets and Match
  a website share a log. Match a website finds them with `editorAsksOf`, and what it asked outlives the Theme tab.
- The prompt says how far it covers the canvas (`coveredBottom`), so the widget is drawn above it.
- **Where it's working.** While a change is asked, the node picked (else the widget) pulses on the canvas, a
  `SelectionFrame` as the marks are, still where motion is reduced.
- **A picture to copy** is attached with the paperclip, pasted or dropped (`PromptField`'s `takesImages`), for a change
  only: new widgets' request takes none. The open widget isn't pictured with it, as nothing draws a widget to an image
  in the browser.
- **Reviewed before it's kept.** A change waiting flips to before and after (`showing`, `flip`), only drawn
  (`tell: false`): no undo step, and nothing saved. What it added or changed is marked on the canvas. While anything waits, the editor's edits wait too
  (`guardEdits`): the prompt opens saying so. Other widgets open only while no change to the open one waits.
- **Follow-ups.** A change carries the last one to the same widget still on it (`turnBefore`), so "make it bigger"
  means what that made. Asked while a change waits, it builds on it, the one before marked `replaced`.
- **The thread is the open widget's** (`threadFor`): its changes, and what wasn't about one widget (new widgets, a
  website's look). It's the editor's, so it outlives the prompt closing and Match a website's tab.
- An ask stops when its page goes, and lets the page go. A change stops when another widget is opened, so its answer
  never lands on that one.
- With no widget open, it asks only for new widgets. They're added at the end, with the samples they need and a site's
  look, and what the kit couldn't draw is said as `missing`. The first of them is opened.
- `useLayoutAsk`, given `layout` and `apply`, changes the one open, so it undoes.
