# ai/src/node

The `./node` entry: the AI's routes. Claude Code answers them on your login (`claude -p`), or Codex with
`CURLYTAIL_AI=codex`, through `../own-login/`. A website is read through `../site/`, which fetches only public
addresses.

Each route takes what the studio's `./requests` made. It writes the prompt from Curlytail's rules with the kit first, so
a model's cache keeps it, and asks for an answer held to a JSON Schema. It answers JSON. To a request that accepts
NDJSON, it answers `{ progress }` lines, then `{ answer }` or `{ error }`.

| File               | What it is                                                                                                      |
| ------------------ | --------------------------------------------------------------------------------------------------------------- |
| `routes.ts`        | `aiRoutes({ routes, log, tools })`, every route at its path; `createAiApp` and `routeNames`                     |
| `answers.ts`       | `ANSWERS`: what answers each call, needing no Node, for these routes and the API's own (`../hosted/`)           |
| `models.ts`        | `AIS`, the AIs that answer; `MODELS`, the model each job is asked of; `currentAi` and `modelFor`, no Node       |
| `askers.ts`        | `askAi`: Claude Code or Codex on this machine's login, as `currentAi` says                                      |
| `tools.ts`         | `AiTools`, what a route asks with: the AI answering, and what reads a site; `defaultTools`                      |
| `change.ts`        | `/api/change`: edits to one widget, a tweak of a small model and a build of a large one                         |
| `widgets.ts`       | `/api/widgets`: new widgets, with a site read first                                                             |
| `widgetPrompts.ts` | What new widgets are asked by: the rules, the site's look, its feed, the kinds to cover and the layouts         |
| `rules.ts`         | `widgetRules`: how a widget is written, styled and varied, shared by a change and by new widgets                |
| `sample.ts`        | `/api/sample`: a sample a widget's match takes                                                                  |
| `layout.ts`        | `/api/layout`: a layout of the library's widgets, from a site's page when one's named                           |
| `blocks.ts`        | `/api/blocks`: a block written as a web component, shown an example                                             |
| `theme.ts`         | `/api/theme`: a site's CSS as the kit's tokens, only those asked about kept, and its font files                 |
| `siteFonts.ts`     | `facesFor` and `fontsFor`: the site's own files for the families a look starts with, as uploads                 |
| `site.ts`          | `siteFor`, a site read for a route; `siteSection`, it as a request's section, its outline and CSS summed up     |
| `content.ts`       | What a request is made of: `userContent`, `createAnswerSchema`, `askWithKit`, `problemsSaid`                    |
| `examples.ts`      | `examplesFor`: the rules' examples, the app's `ai.guide` over Curlytail's                                       |
| `refused.ts`       | `refused(problem)`: a request the caller got wrong, answered as a 400 and not logged as the server's failure    |
| `progress.ts`      | Steps as sentences, each sent once: `stepper`, `widgetSteps`, `oneSteps`                                        |
| `building/`        | A whole library built with no studio page open: `createBuilder`, `buildRoutes` (`building/README.md`)           |
| `agent/`           | A kit's tools for an agent, and a studio's: `kitTools`, `studioTools` (`agent/README.md`)                       |
| `drawWidget.ts`    | `drawWidget`: a widget's markup made with this process's Vue and the kit, pictured in the site reader's browser |
| `libraryKit.ts`    | `libraryKit`: the kit a build and an agent check a library's widgets against, its extensions' blocks added      |
| `activity.ts`      | A line for each request in the terminal: what it asks for, each step, how it ended                              |

- Each route is at its path in `CALLS`. `serveLocal` answers `GET /api/ping` beside them, for a connection's check.
- `MODELS` has one line a job: the model, and how hard it thinks. `CURLYTAIL_AI` picks the AI, Codex's models left to
  its own default. `CURLYTAIL_AI_MODEL` overrides the model for every job, each keeping its effort. `modelFor` names
  the job too, for an asker that counts.
- What a call's answer needs, `answers.ts` and the files it imports, uses no Node, so a Worker answers with it.
- The prompt puts the kit first, so a model's cache keeps it. `userContent` puts a request's pictures first.
- `blocks.ts` needs nothing of Curlytail's: the request says what a block is held to, and what asked checks the answer
  and tries it. Its example is held to the same rules its answer is.
- **Tests run with no model.** A route given `tools` asks a stand-in for the model, or reads a site served beside it:
  no login and nothing fetched from the internet.
