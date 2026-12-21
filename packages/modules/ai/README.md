<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/ai.svg" width="176" height="176" alt="Curlytail AI">

# @curlytail/ai

</div>

The AI, a module of the studio. It makes widgets, layouts, a site's look and a library's own blocks from words. Each
answer is held to the kit before it's kept, and asked again until it fits. Leave it out and everything is made by hand.

## Using it

A studio has it when it's in both lists of modules, its pages' and its server's. A dev server that runs the AI adds its
routes as middleware (`createAiMiddleware`, from `./node`), as `curlytailAiPlugin` in `packages/ai-cli` does.

```ts
// The pages' (apps/studio/src/modules.ts)
import ai from '@curlytail/ai/studio'
export const studioModules = [ai]

// The API's (apps/api/src/modules.ts)
import ai from '@curlytail/ai/server'
export const serverModules = [ai]
```

## Entries

| Entry        | What it is                                                                                      |
| ------------ | ----------------------------------------------------------------------------------------------- |
| `./requests` | What the AI is asked and what its answers are held to, with no Vue and no Node                  |
| `./studio`   | Its studio part (`defineModule`): the prompt, Match a website, the ask boxes and Settings → AI  |
| `./server`   | Its server part, the default export, which hands a build on to a Curlytail AI; safe in a Worker |
| `./node`     | The AI's routes in Node, a library built with no page open, and an agent's tools                |

**`./requests`** is what the studio and a build both ask with.

- `askUntilItFits` is the one loop: up to `MAX_ATTEMPTS` tries, each told what was wrong with the last.
- `createEditSchema` and `createWidgetsSchema` make the schema a model answers in, with only the kit's blocks and props.
- `checkedGuide` is the app's examples for the rules (`ai.guide`).
- Advice is said once of an answer that's otherwise right: `narrowAdvice`, `spacingAdvice`, `coverageAdvice`,
  `repetitionAdvice` and `splitAdvice`, with `kindField`, `pixelsOf` and `scoreLibrary`.
- Each kind of answer has its request and its check:
  - new widgets: `newWidgetsRequest`, `checkNewWidgets` and `samplesToBuildFor`;
  - a layout: `newLayoutRequest`, `checkNewLayout` and `checkChangedLayout`;
  - a sample for a widget with none: `askForSample`, `sampleRequest` and `checkSample`;
  - a block: `askForBlock` and `aiBlocksFiles`.
- `applyEdits` applies a widget's edits all or nothing.

**`./studio`** puts the AI in the studio's pages, and gives `ai`, a service.

- **In the editor**, Ask AI sits top centre (⌘J), and the prompt grows out of it. It switches between new widgets for
  the library and the widget open. New widgets are added with their samples, and the first is opened. About the open
  widget, it can name an element on it (`@`, or the canvas's Ask the AI) and have a design attached. A quick command is
  made at once, and anything else is asked of the AI. Its edits are held to the kit and applied as one step to undo,
  then kept, discarded or tried again.
- **Match a website**, in the Theme tab, puts a site's look onto the theme and keeps its font files with the library.
- **An ask box** sits at each of the studio's places, with things to start from. The studio's paw walks behind it
  (Curlytail's, unless its branding gives one).
  - Home: what to make, and in which library.
  - A library's overview: new widgets, described or from a website, added with their samples. Once they're kept, the
    site's front page is laid out. On each widget's card, the editor opens on it with the prompt open. On a card with
    no sample, it offers Make a sample.
  - Its Layouts page and the layout editor: a new layout, or the open one changed so it undoes.
  - Its Extensions page: a block written as a web component. It's drawn in a sandboxed frame before Keep adds it to
    the library's AI blocks extension.
- **Settings → AI** connects a Curlytail AI on someone's machine, by its address and token, when the studio's own server
  runs none.

**`./server`**'s default export is its server part. It imports nothing of Node, so it's safe in a
Worker. It answers `/api/ai/build` and `/api/ai/build/status` by handing them to the Curlytail AI the request names
(`ai: { url, token }`), with the caller's login. `BUILD_PATHS` are those paths. `AI_ROUTES` are those routes as data for
the API page, and `NOT_LISTED` are the Curlytail AI's own routes, which it doesn't list.

**`./node`** answers the AI's calls on a machine that can run a model.

- `createAiApp` and `createAiMiddleware` answer `/api/widgets`, `/api/generate`, `/api/sample`,
  `/api/layout`, `/api/blocks` and `/api/theme`. The middleware answers `GET /api/ping` too.
- Claude Code answers them on your login (`claude -p`), or Codex with `CURLYTAIL_AI=codex`. The model each job is asked
  of is in one table, `MODELS`.
- Progress comes back as NDJSON, and the terminal gets a line for each request.
- A website is read with `@munsonlabs/sitereader`. Its outline and look go to new widgets and a layout. Its CSS, as the
  kit's tokens, and its font files go to `/api/theme`.
- `createBuilder` and `buildRoutes` build a whole library with no studio page open. A job is answered at once, its steps
  can be asked about, and it saves as whoever asked.
- `evaluate` builds a library for each feed and scores it, saving nothing, to compare versions of the rules.
- `kitTools` and `studioTools` give an agent a kit's tools and a studio's, held to the studio's checks.

## Asking and checking

A model is asked with the kit described (`describeKit`, from `@curlytail/sdk/checks`) and a JSON Schema made from it.
The schema lists only the kit's blocks, each with only its own props. It binds only to the kit's sources and the paths
every widget reads (`item`, `repeat`, `state`, `props`).

The schema narrows what comes back, but it can't hold it to everything: a component made in the same answer, a slot's
rules, a prop's value. So an answer is checked by the kit's own checks too. One that fails is asked again, told what was
wrong, up to three times (`askUntilItFits`). The studio's prompt and a build with no studio open use the same loop and
checks, so an answer gets the same tries wherever it's asked for.

## Each kind of answer

- **New widgets** come back whole, with any samples they need, and the library's look when a site was asked for.
  - Each is admitted (`admit`) at the version the studio writes, as anything from outside the studio is.
  - Each is held to the kit, with the library's components and the answer's own, and to ids no other widget has.
  - Each is held to the order widgets are picked in (one before it mustn't take all its data), and to a sample that
    draws it.
  - A whole library made from a site's own feed is sent back once with what would make it better: samples nothing
    draws, pieces worth a component, parts drawn twice, a widget that doesn't read narrow, and parts with no room
    between them.
- **A sample** for a widget with none is one record, shaped like the app's samples. Its key must be one no other sample
  has. It's held to the library's order too: the widget asked about must be the first whose match takes it. If not,
  it's asked again, told which widget comes first.
- **A layout** of the library's widgets is held to the kit (`validateLayout`) and to the library. A slot naming a widget
  the library hasn't got, or a variant its widget hasn't, is refused and asked again. It isn't dropped, as that would
  leave the page short of what was asked for. A layout that's changed keeps its id and what the studio says of it: its
  name, the pages it's for, its variants and its widths.
- **A block** is always a web component. It's one file of plain JavaScript that defines its element, draws in its shadow
  from the tokens a block can rely on (`STABLE_TOKENS`), and exports its block.
  - A library loads it as any extension. There's no framework to match and nothing to build, and its shadow keeps it
    apart from the page.
  - Its file is first held to that as text: nothing imported or fetched, and nothing of the page around it touched.
  - Then it's tried, and the block it exports is held to its spec: one block, named `Ai…` and `ai-…`, in the AI blocks
    group, with a default for each prop and what it's for.

## Trying it locally

`./node` runs the `claude` command on whoever's machine it is, on their own login. There's no API key, and nothing to
put in a file. Install Claude Code and sign in to it yourself, once (`claude`, then `/login`). `CURLYTAIL_AI=codex` asks
the `codex` command instead, on its own login. Which model each job is asked of is `MODELS`, in `src/node/models.ts`.
`CURLYTAIL_AI_MODEL` names one model for every job.

The API's dev server (`apps/api`, `npm run dev`) answers the AI's routes, on this machine only. Signed in to `claude`
yourself, open a widget and press Ask AI, or Match a website in the Theme tab. Settings → AI says whether the studio's own
server answers. A deployed studio's server runs no model, so there Settings → AI connects one on your machine:
`curlytail-ai serve` (`packages/ai-cli`).

## Building a library headless

`createBuilder({ studio, load, studioFor })` builds a library as the studio's page would, with no page open. In order,
it:

- loads the library's app where it's installed (`load`, `kitFromApp` from `@curlytail/builds/node`). That's the kit the
  studio edits it with, not a copy of the app's source;
- asks for widgets, with the same requests, checks and tries;
- saves them to the drafts, with the look and samples;
- lays it out as the site the prompt names;
- publishes it to Preview, or makes it live, when asked.

`buildRoutes` makes it `POST /api/build`, which answers with a job at once, and `/api/build/status`. The status gives its
steps, each `{ at, text, phase }`, then what it made or why it failed. The API's dev server answers `/api/ai/build` this
way. A deployed studio hands it to the Curlytail AI the request names.

`evaluate({ feeds, app })` builds a library for each feed the same way, with the model `MODELS` names (or
`CURLYTAIL_AI_MODEL`). It saves nothing, and scores each library (`scoreLibrary`): its widgets, components and variants,
how much of the feed it draws, and how many tries it took. It gives a total too. That sets one version of the rules and
prompts against another on several sites, as one site can flatter either. A feed that can't be built is scored as
failed, with its reason. `curlytail-ai eval` runs it, and `curlytail-ai mcp` gives an agent `kitTools` and
`studioTools`.

## In a Worker

A studio on Cloudflare can't run a model: there's no `claude` there, nor anyone's login. So its server part only hands a
build on, to the Curlytail AI the request names. That runs on a machine with Claude Code, reached through a tunnel. It
builds, and saves back to the studio as whoever asked (`login`, their `Authorization`).
