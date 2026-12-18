<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/ai.svg" width="176" height="176" alt="Curlytail AI">

# @curlytail/ai

</div>

The AI, a module of the studio: widgets, layouts, a site's look and blocks of a library's own asked for in words, each
answer held to the kit before it's kept, and asked again until it fits. Leave it out and everything is made by hand.

## Using it

A studio has it when it's in both lists of modules, its pages' and its server's; a dev server that runs the AI adds its
routes as middleware (`createAiMiddleware`, from `./node`, as `curlytailAiPlugin` in `packages/ai-cli` does):

```ts
// The pages' (apps/studio/src/modules.ts)
import ai from '@curlytail/ai/studio'
export const studioModules = [ai]

// The server's (apps/studio/functions/[[path]].ts)
import ai from '@curlytail/ai/server'
export const serverModules = [ai]
```

## Entries

| Entry        | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `./requests` | No Vue, no Node: what the AI is asked and its answers held to. `askUntilItFits`, the one loop the studio and a build ask with, `MAX_ATTEMPTS` tries each told what was wrong; `createEditSchema` and `createWidgetsSchema`, a model's answer with only the kit's blocks and props; `checkedGuide`, the app's examples for the rules (`ai.guide`); and advice said once of an answer that's otherwise right: `narrowAdvice`, `spacingAdvice`, `coverageAdvice`, `repetitionAdvice`, `splitAdvice`, with `kindField`, `pixelsOf` and `scoreLibrary`. Each kind of answer: new widgets (`newWidgetsRequest`, `checkNewWidgets`, `samplesToBuildFor`), a layout (`newLayoutRequest`, `checkNewLayout`, `checkChangedLayout`), a sample for a widget with none (`askForSample`, `sampleRequest`, `checkSample`) and a block (`askForBlock`, `aiBlocksFiles`); `applyEdits`, a widget's edits applied all or nothing                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `./studio`   | Its studio part (`defineModule`): in the editor, Ask AI top centre (⌘J) and the prompt growing out of it, switched between new widgets for the library (added with their samples, the first opened) and the widget open, an element on it (`@`, or the canvas's Ask the AI) and a design attached, a quick command made at once and anything else asked of the AI, its edits held to the kit, applied as one step to undo, and kept, discarded or tried again; Match a website in the Theme tab, a site's look onto the theme and its font files kept with the library; an ask box at each of the studio's places, each with things to start from and the studio's paw walking behind it (Curlytail's unless its branding gives one): Home (in which library), a library's overview (new widgets, described or from a website, added with their samples, and the site's front page laid out once they're kept; on each widget's card, the editor opened on it with the prompt open, and on one with no sample, Make a sample), its Layouts page and the layout editor (a layout, or the open one changed so it undoes), and its Extensions page (a block written as a web component, drawn in a sandboxed frame before Keep adds it to the library's AI blocks extension); Settings → AI, a Curlytail AI on someone's machine connected with its address and token when the studio's own server runs none; `ai`, a service |
| `./server`   | Its server part, `aiServer()` (the default export made with it), safe in a Worker as it imports nothing of Node: `/api/ai/build` and `/api/ai/build/status`, handed to the Curlytail AI the request names (`ai: { url, token }`) with the caller's login; `BUILD_PATHS`, those paths; `AI_ROUTES`, those routes as data for the API page, and `NOT_LISTED`, the Curlytail AI's own                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `./node`     | The AI's routes in Node (`createAiApp`, `createAiMiddleware`, `aiRoutes`): `/api/widgets`, `/api/generate`, `/api/sample`, `/api/layout`, `/api/blocks` and `/api/theme`, answered by Claude Code on your login (`claude -p`), or Codex with `CURLYTAIL_AI=codex`, a model a job in one table (`MODELS`), progress as NDJSON and a line a request in the terminal, and `GET /api/ping` from the middleware; a website read with `@munsonlabs/sitereader`: its outline and look for new widgets and a layout, its CSS as the kit's tokens and its font files for `/api/theme`; a whole library built with no studio page open (`createBuilder`, `buildRoutes`), a job answered at once, its steps asked about, saved as whoever asked; `evaluate`, a library built for each feed and scored, nothing saved, to compare versions of the rules; a kit's tools for an agent, and a studio's (`kitTools`, `studioTools`), held to the studio's checks                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

## Asking and checking

A model is asked with the kit described (`describeKit`, from `@curlytail/sdk/checks`) and a JSON Schema made from it,
which lists only the kit's blocks, each with only its own props, and binds only to the kit's sources and the paths
every widget reads (`item`, `repeat`, `state`, `props`). The schema narrows what comes back but can't hold it to
everything (a component made in the same answer, a slot's rules, a prop's value), so an answer is checked by the kit's
own checks too, and one that fails is asked again, told what was wrong, up to three times (`askUntilItFits`). The
studio's prompt and a build with no studio open use the same loop and checks, so an answer gets the same tries wherever
it's asked for.

## Each kind of answer

- **New widgets** come back whole, with any samples they need and the library's look when a site was asked for. Each is
  admitted (`admit`) at the version the studio writes, as anything from outside it is, then held to the kit with the
  library's components and the answer's own, to ids no other widget has, to the order widgets are picked in (one
  before it mustn't take all its data), and to a sample drawing it. A whole library from a site's own feed is sent back
  once with what would make it better: samples nothing draws, pieces worth a component, parts drawn twice, a widget
  that doesn't read narrow, parts with no room between them.
- **A sample** for a widget with none is one record shaped like the app's samples, held to a key no other sample has
  and to the library's order: the widget asked about must be the first whose match takes it, or it's asked again, told
  which widget comes first.
- **A layout** of the library's widgets is held to the kit (`validateLayout`) and to the library: a slot naming a widget
  the library hasn't got, or a variant its widget hasn't, is refused and asked again rather than dropped, as dropping it
  would leave the page short of what was asked for. One changed keeps its id, and what the studio says of it (its name,
  the pages it's for, its variants, its widths).
- **A block** is always a web component: one file of plain JavaScript defining its element, drawing in its shadow from
  the tokens a block can rely on (`STABLE_TOKENS`), and exporting its block. A library loads it as any extension, with
  no framework to match and nothing to build, and its shadow keeps it apart from the page. Its file is held to that as
  text first (nothing imported or fetched, nothing of the page around it touched), then tried, and the block it exports
  held to its spec: one block, `Ai…` and `ai-…`, in the AI blocks group, each prop with a default and what it's for.

## Trying it locally

`./node` runs the `claude` command on whoever's machine it is, on their own login: no API key, nothing to put in a
file. Install Claude Code and sign in to it yourself, once (`claude`, then `/login`); `CURLYTAIL_AI=codex` asks the
`codex` command instead, on its own login. Which model each job is asked of is `MODELS`, in `src/node/models.ts`;
`CURLYTAIL_AI_MODEL` names one for every job.

The studio's dev server (`apps/studio`, `npm run dev`) answers the AI's routes so, on this machine only: signed in to
`claude` yourself, open a widget and press Ask AI, or Match a website in the Theme tab. Settings → AI says whether the
studio's own answers. A deployed studio's server runs no model, so there Settings → AI connects one on your machine: `curlytail-ai serve`
(`packages/ai-cli`).

## Building a library headless

`createBuilder({ studio, load, studioFor })` builds a library as the studio's page would, with no page open: it loads
the library's app where it's installed (`load`, `kitFromApp` from `@curlytail/builds/node`: the kit the studio edits
it with, not a copy of the app's source), asks for widgets and checks them with the same requests, checks and tries,
saves them to the drafts with the look and samples, lays it out as the site the prompt names, and publishes it to
Preview, or makes it live, when asked. `buildRoutes` makes it `POST /api/build` (a job, at once) and
`/api/build/status` (its steps, each `{ at, text, phase }`, then what it made or why it failed). The studio's dev server
answers `/api/ai/build` so; a deployed studio hands it to the Curlytail AI the request names.

`evaluate({ feeds, app })` builds a library for each feed the same way, with the model `MODELS` names (or
`CURLYTAIL_AI_MODEL`), saves nothing, and scores each (`scoreLibrary`: its widgets, components and variants, how much
of the feed it draws, how many tries) with a total: one version of the rules and prompts set against another on
several sites, as one site can flatter either. A feed that can't be built is scored as failed, with its reason.
`curlytail-ai eval` runs it; `curlytail-ai mcp` gives an agent `kitTools` and `studioTools`.

## In a Worker

A studio on Cloudflare can't run a model: there's no `claude` there, nor anyone's login. So its server part only hands
a build on, to the Curlytail AI the request names, running on a machine with Claude Code and reached through a tunnel;
that builds, and saves back to the studio as whoever asked (`login`, their `Authorization`).
