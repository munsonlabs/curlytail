# ai/src/node

The `./node` entry: the AI's routes, answered by Claude Code on your login (`claude -p`), or Codex with
`CURLYTAIL_AI=codex`, through `@munsonlabs/ghostwriter`; a website read through `@munsonlabs/sitereader`, which fetches
only public addresses. Each route takes what the studio's `./requests` made, writes the prompt from Curlytail's rules
with the kit first (so a model's cache keeps it), asks for an answer held to a JSON Schema, and answers JSON, or, to a
request that accepts NDJSON, `{ progress }` lines and then `{ answer }` or `{ error }`.

| File               | What it is                                                                                                                                                                                                    |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `routes.ts`        | `aiRoutes({ routes, log, tools })`, every route at its path (`CALLS`); `createAiApp` (a Hono app), `createAiMiddleware` (Node middleware, answering `GET /api/ping` with the AI it asks too) and `routeNames` |
| `models.ts`        | `MODELS`, which model each job is asked of and how hard it thinks, one line a job; `currentAi` (`CURLYTAIL_AI`), `modelFor` (`CURLYTAIL_AI_MODEL` over every job), `askAi`                                    |
| `tools.ts`         | `AiTools`, what a route asks with: the AI answering, and what reads a site; `defaultTools`                                                                                                                    |
| `generate.ts`      | `/api/generate`: edits to one widget, a tweak of a small model and a build of a large one                                                                                                                     |
| `widgets.ts`       | `/api/widgets`: new widgets, with a site read first (`siteFor`), its look in a theme or each widget's vars, its own feed and the app's layouts                                                                |
| `widgetPrompts.ts` | What new widgets are asked by: the rules, the site's look, its feed, the kinds to cover and the layouts                                                                                                       |
| `rules.ts`         | `widgetRules`: how a widget is written, styled and varied, the rules changing one and making new ones share                                                                                                   |
| `sample.ts`        | `/api/sample`: a sample a widget's match takes                                                                                                                                                                |
| `layout.ts`        | `/api/layout`: a layout of the library's widgets, from a site's page when one's named                                                                                                                         |
| `blocks.ts`        | `/api/blocks`: a block written as a web component, shown an example (`BLOCK_EXAMPLE`) held to the rules its answer is                                                                                         |
| `theme.ts`         | `/api/theme`: a site's CSS as the kit's tokens, only those asked about kept, and its font files                                                                                                               |
| `siteFonts.ts`     | `facesFor` and `fontsFor`: the site's own files for the families a look starts with, as uploads a library keeps                                                                                               |
| `site.ts`          | `siteSection`: a site as a request's section, its outline and its CSS summed up                                                                                                                               |
| `content.ts`       | What a request is made of: `userContent` (its pictures, then its sections), `createAnswerSchema`, `askWithKit`, `issuesSaid`                                                                                  |
| `examples.ts`      | `examplesFor`: the rules' examples, the app's `ai.guide` over Curlytail's                                                                                                                                     |
| `progress.ts`      | Steps as sentences, each sent once: `stepper`, `widgetSteps`, `oneSteps`                                                                                                                                      |
| `building/`        | A whole library built with no studio page open: `createBuilder`, `buildRoutes` (`building/README.md`)                                                                                                         |
| `agent/`           | A kit's tools for an agent, and a studio's: `kitTools`, `studioTools` (`agent/README.md`)                                                                                                                     |
| `activity.ts`      | A line a request in the terminal: what it asks for, each step, how it ended (`loggedRoutes`, `timed`)                                                                                                         |

A try after the first is told what was wrong with the last (`attempt`: `{ answer, issues }`, as `askUntilItFits` makes
it). A route given `tools` asks a stand-in for the model, or reads a site served beside it: that's how its tests run,
with no model, no login and nothing fetched from the internet.
