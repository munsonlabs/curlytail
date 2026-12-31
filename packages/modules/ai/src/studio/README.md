# ai/src/studio

The AI in the studio: what answers it, and its parts in the editor and Settings. Each part is `lazy`, loaded as it's
drawn.

| File or folder | What it is                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------------ |
| `service.ts`   | `aiService(host, { localAi })`, the `ai` service: what answers the AI's calls, the prompt's state, the guide |
| `plugin.ts`    | `aiPlugin(ai, context)`, the editor's plugin: Ask AI, the prompt, and Match a website                        |
| `libraryAi.ts` | `libraryAi(host, library)`: what a library tells the AI, its app's `ai` with a webview's laid over it        |
| `ask/`         | The ask boxes at the studio's places, each a part                                                            |
| `prompt/`      | The prompt: asking about the open widget, checking the answer and applying it; new widgets and layouts       |
| `match-site/`  | Match a website                                                                                              |
| `connect/`     | Reaching an AI: its client, the browser's connection, and Settings → AI                                      |

**`service.ts`.** The `ai` service has:

- `call(name)`, what answers each of the AI's calls now: a Curlytail AI connected in Settings, else the studio's API
  once `/api/ai/hosted` says it answers the AI itself;
- `answering`, whether anything does;
- `hostedToday`, where the person stands today with the API's own AI, as `/api/ai/hosted` last said;
- `bar`, whether the prompt is open and the text it opens with; `ask(draft)` opens it and `close()` closes it;
- `waitingWidgets`, new widgets waiting to be kept, by library, which the overview's cards and the widget list mark;
- `makingWidgetsIn`, the libraries whose ask box is making new widgets, for `MakingCard` to stand in for them;
- the open library's `guide`, `libraryAi(library)` for its words and ideas, and `keepFonts`.

A studio on this machine may name the Curlytail AI running beside it (`aiStudio({ localAi })`), as `apps/studio`'s
dev server does. The service connects to it as Settings would, unless this browser has another connected.

**`plugin.ts`** puts Ask AI first in the bottom bar and the prompt over it (`bottom`). Match a website is in the Theme
tab while something can answer it. New widgets waiting are Not kept yet in the widget list (`widgetMarks`). It adds ⌘J
to the shortcuts sheet and a step to the tour. It gives other plugins the `ai` service, which the inspector's Ask the AI
reaches.

**`ask/`** has a box on Home, a library's overview, its Layouts page, the layout editor and its Extensions page.
