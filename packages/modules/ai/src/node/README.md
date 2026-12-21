# ai/src/node

The `./node` entry: the AI's routes. Claude Code answers them on your login (`claude -p`), or Codex with
`CURLYTAIL_AI=codex`, through `@munsonlabs/ghostwriter`. A website is read through `@munsonlabs/sitereader`, which
fetches only public addresses.

Each route takes what the studio's `./requests` made. It writes the prompt from Curlytail's rules with the kit first, so
a model's cache keeps it, and asks for an answer held to a JSON Schema. It answers JSON. To a request that accepts
NDJSON, it answers `{ progress }` lines, then `{ answer }` or `{ error }`.

| File               | What it is                                                                                                     |
| ------------------ | -------------------------------------------------------------------------------------------------------------- |
| `routes.ts`        | `aiRoutes({ routes, log, tools })`, every route at its path; `createAiApp`, `createAiMiddleware`, `routeNames` |
| `models.ts`        | `MODELS`, the model each job is asked of; `currentAi`, `modelFor` and `askAi`                                  |
| `tools.ts`         | `AiTools`, what a route asks with: the AI answering, and what reads a site; `defaultTools`                     |
| `generate.ts`      | `/api/generate`: edits to one widget, a tweak of a small model and a build of a large one                      |
| `widgets.ts`       | `/api/widgets`: new widgets, with a site read first (`siteFor`)                                                |
| `widgetPrompts.ts` | What new widgets are asked by: the rules, the site's look, its feed, the kinds to cover and the layouts        |
| `rules.ts`         | `widgetRules`: how a widget is written, styled and varied, shared by a change and by new widgets               |
| `sample.ts`        | `/api/sample`: a sample a widget's match takes                                                                 |
| `layout.ts`        | `/api/layout`: a layout of the library's widgets, from a site's page when one's named                          |
| `blocks.ts`        | `/api/blocks`: a block written as a web component, shown an example                                            |
| `theme.ts`         | `/api/theme`: a site's CSS as the kit's tokens, only those asked about kept, and its font files                |
| `siteFonts.ts`     | `facesFor` and `fontsFor`: the site's own files for the families a look starts with, as uploads                |
| `site.ts`          | `siteSection`: a site as a request's section, its outline and its CSS summed up                                |
| `content.ts`       | What a request is made of: `userContent`, `createAnswerSchema`, `askWithKit`, `issuesSaid`                     |
| `examples.ts`      | `examplesFor`: the rules' examples, the app's `ai.guide` over Curlytail's                                      |
| `progress.ts`      | Steps as sentences, each sent once: `stepper`, `widgetSteps`, `oneSteps`                                       |
| `building/`        | A whole library built with no studio page open: `createBuilder`, `buildRoutes` (`building/README.md`)          |
| `agent/`           | A kit's tools for an agent, and a studio's: `kitTools`, `studioTools` (`agent/README.md`)                      |
| `activity.ts`      | A line for each request in the terminal: what it asks for, each step, how it ended                             |

**`routes.ts`.** Each route is at its path in `CALLS`. `createAiApp` makes them a Hono app, and `createAiMiddleware`
makes them Node middleware. The middleware also answers `GET /api/ping` with the AI it asks.

**`models.ts`.** `MODELS` has one line a job: the model, and how hard it thinks. `currentAi` is the AI that answers
(`CURLYTAIL_AI`). `modelFor` gives a job's model, which `CURLYTAIL_AI_MODEL` overrides for every job. `askAi` asks the AI
that answers.

**`widgets.ts`.** The site's look goes in a theme or in each widget's vars. Its own feed and the app's layouts go with
it.

**`blocks.ts`.** The example it's shown is held to the same rules its answer is.

**`siteFonts.ts`.** The fonts come back as uploads a library keeps.

**`content.ts`.** `userContent` puts a request's pictures first, then its sections.

**`activity.ts`** is `loggedRoutes` and `timed`.

A try after the first is told what was wrong with the last (`attempt`: `{ answer, issues }`, as `askUntilItFits` makes
it). A route given `tools` asks a stand-in for the model, or reads a site served beside it. That's how its tests run,
with no model, no login and nothing fetched from the internet.
