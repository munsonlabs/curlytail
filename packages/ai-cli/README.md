<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/ai-cli.svg" width="176" height="176" alt="Curlytail AI command">

# packages/ai-cli

</div>

`@curlytail/ai-cli`, the `curlytail-ai` command: the Curlytail AI on your own Claude Code login (or Codex's), for a
studio hosted elsewhere, and building its libraries.

| Entry                                       | What it is                                                                                                    |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `curlytail-ai` (bin, `bin/curlytail-ai.js`) | The command: `serve`, `mcp`, `schema`, `edit` and `eval`, each below; `curlytail-ai` alone says how it's used |

```sh
curlytail-ai serve --origin https://studio.example.com
```

It prints an address and a token: paste both into the studio's **Settings → AI**. A studio's pages then ask it for new
widgets, edits, a sample, a site's look, a layout or a block: each request brings what it needs (the kit described,
the answer's schema, the samples), and this answers it with the AI module's routes (`@curlytail/ai/node`), running
`claude -p` on your login. No API key, and nothing of the app is copied here.

- It listens on **127.0.0.1 only**, so nothing else on the network reaches it, and wants **its token on every request**,
  as any page you visit can reach 127.0.0.1: the token is what says a request is the studio's.
- It answers **only the `--origin` given** (the studio's pages), and refuses one with none: another site's page
  couldn't run a model on your login, even with the token. `--origin` is required.
- The token is made as it starts and printed; `CURLYTAIL_AI_TOKEN` keeps one between runs. Never as an argument, where
  the shell's history and the process list show it.

| Option            | Does                                                                                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--origin <site>` | The studio whose pages it answers, any number; required unless `--studio` names it                                                                            |
| `--studio <site>` | Builds whole libraries for that studio too (`/api/build`, which the studio's `/api/ai/build` hands it), saving as whoever asked, else as this machine (below) |
| `--port <n>`      | Where it listens, 4317 (what Settings → AI suggests)                                                                                                          |
| `--tunnel`        | Reachable from the internet through a Cloudflare quick tunnel (no account, a new address each run): it prints that address, and stops if the tunnel drops     |
| `--ai codex`      | Codex on your ChatGPT login instead (`CURLYTAIL_AI=codex`); `--model` asks one model for every job (`CURLYTAIL_AI_MODEL`)                                     |

`GET /api/ping` answers its version, the AI it asks and its routes. While it runs it says what it's doing, a timed line
each: the first time a studio reaches it, each request, its steps, and how it ended.

## Building for a studio

A deployed studio's server runs no model: its `/api/ai/build` hands the build to the Curlytail AI the request names
(`"ai": { "url", "token" }`, this, reached through `--tunnel`), with the caller's login. Started with `--studio`, this
builds it: the library's app loaded where it's installed (`kitFromApp`), widgets and a layout asked for and checked as
the page does, saved to the studio and released when asked (`createBuilder`, in `@curlytail/ai/node`). It saves as the
login the request brings, else as this machine, from its environment (`serverHeaders()`): a client of the studio's
OIDC provider by client credentials (`CURLYTAIL_OIDC_ISSUER`, `CURLYTAIL_CLIENT_ID`, `CURLYTAIL_CLIENT_SECRET` and
`CURLYTAIL_OIDC_AUDIENCE`), its token renewed as it runs, or a token it has, `CURLYTAIL_TOKEN`. Where the studio has
roles, each is refused as the studio would refuse whoever it saves as: a person at their role in the library, this
machine's client at the role its token claims and in the libraries its client id is given (a library's sharing).

## A kit's tools for an agent

```sh
curlytail-ai mcp --app https://app.example.com/curlytail [--studio https://studio.example.com]
```

The kit of the app installed at `--app`, as an MCP server on stdio (`@munsonlabs/mcpline`), for Claude Code, Claude
Desktop or an editor to run: `describe_kit`, `list_samples`, `validate_widget` (against the library's components too)
and `edit_widget`, held to the checks the studio holds its own AI to, so an agent's widget opens in the studio as if
it had been made there. With `--studio`, the studio's libraries too: `list_libraries`, `list_drafts`, `save_draft` (a
valid widget only), `publish`, as the studio's Publish does, the drafts, layouts and look together in one release on
Preview, so what's live never mixes one widget's new version with an old layout, and `make_live`; signed in as
`serve`'s builds are, from the environment, so an agent reaches only the libraries its client (or the person whose
`CURLYTAIL_TOKEN` it has) is shared, at that role, each refusal the studio's sentence. It asks no AI.

```json
{ "mcpServers": { "curlytail": { "command": "npx", "args": ["curlytail-ai", "mcp", "--app", "https://app.example.com/curlytail"] } } }
```

`curlytail-ai schema --app …` prints the edits the kit allows, as a JSON Schema, and `curlytail-ai edit <widget.json>
<edits.json | -> --app …` applies edits to a widget's file and writes it back while it's valid.

## Comparing versions of the AI's rules

```sh
curlytail-ai eval https://example.com/feed.json https://example.org/feed.json --app https://app.example.com/curlytail
```

Builds a library for each feed as "based on their site" does (`evaluate`, in `@curlytail/ai/node`), with the kit of
the app installed at `--app` and the model the AI's settings name (`--ai`, `--model` as `serve`'s), and saves nothing:
no library, no draft, no file but the app's studio entry kept in the temp folder, as every load keeps it. It prints a
score for each as it's done (its widgets, components and variants, how much of the feed it draws, how many tries) and
a total; `--json` prints them as JSON. Several feeds, because one site can flatter one version of the rules and not
another. A feed that can't be built is scored as failed with its reason, the rest still run, and it ends with 1.
`--site` names the site whose look and outline each is built from (each feed's own, else); `--cover kit` adds the
kinds the app can send that a feed hasn't. Each is a real build: minutes, and the model's time.

## In the API's dev server

`curlytailAiPlugin()` (`src/vite.ts`) is the same AI in `apps/api`'s dev server, for the studio calling it: its routes,
`/api/ai/build` building there, only for this machine. Node runs a Vite config's imports as they are, so it imports
only Node's and loads the rest through the dev server, at its first request.

## Published as one bundle

It's published on its own as `@curlytail/ai-cli`, so it runs with nothing else installed, from a preview before any
release:

```sh
npx https://pkg.pr.new/munsonlabs/curlytail/@curlytail/ai-cli@<commit> serve --origin https://studio.example.com
```

`vp run build` here bundles it into `dist/` (`vite.config.ts`'s `pack`), building first each package it carries:
Curlytail's that aren't on npm yet (`CARRIED`: core, the sdk, the ai, builds, extensions, releases and webviews modules'
entries it uses, ghostwriter, sitereader, feedshape and mcpline), each from its own build. What's on npm is installed
with it (`ON_NPM`: its `dependencies`, Vue, Hono, DOMPurify, fflate and sigil, and its optional peers, Playwright for
reading a site's pictures and the video player, which only drawing needs). So the bundle holds one Curlytail, which an
app's studio entry is handed as a studio's page hands it its own: a second copy would make blocks and kits the entry
can't use. When one of the carried packages is published, its line leaves `CARRIED` and joins `dependencies`.

## In the repo

`bin/curlytail-ai.js` runs `src/cli.ts` through Vite where there's source, so a change runs with nothing built
(`npx curlytail-ai serve --origin http://localhost:5197`), and the bundle, `dist/cli.mjs`, where there isn't, once
installed. `npm test` runs its tests, with no model: a stand-in answers.
