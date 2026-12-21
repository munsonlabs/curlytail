<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/ai-cli.svg" width="176" height="176" alt="Curlytail AI command">

# packages/ai-cli

</div>

`@curlytail/ai-cli`, the `curlytail-ai` command. It's the Curlytail AI on your own Claude Code login (or Codex's), for a
studio hosted elsewhere, and it builds that studio's libraries.

| Entry                                       | What it is                                                                                                    |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `curlytail-ai` (bin, `bin/curlytail-ai.js`) | The command: `serve`, `mcp`, `schema`, `edit` and `eval`, each below; `curlytail-ai` alone says how it's used |

```sh
curlytail-ai serve --origin https://studio.example.com
```

It prints an address and a token: paste both into the studio's **Settings → AI**. A studio's pages then ask it for new
widgets, edits, a sample, a site's look, a layout or a block. Each request brings what it needs: the kit described, the
answer's schema, the samples. This answers it with the AI module's routes (`@curlytail/ai/node`), running `claude -p`
on your login. It needs no API key, and nothing of the app is copied here.

- It listens on **127.0.0.1 only**, so nothing else on the network reaches it. It wants **its token on every request**,
  as any page you visit can reach 127.0.0.1. The token is what says a request is the studio's.
- It answers **only the `--origin` given** (the studio's pages), and refuses a request with none. So another site's
  page couldn't run a model on your login, even with the token. `--origin` is required.
- The token is made as it starts, and printed. `CURLYTAIL_AI_TOKEN` keeps one between runs. It's never an argument,
  where the shell's history and the process list would show it.

| Option            | Does                                                                               |
| ----------------- | ---------------------------------------------------------------------------------- |
| `--origin <site>` | The studio whose pages it answers, any number; required unless `--studio` names it |
| `--studio <site>` | Builds whole libraries for that studio too (below)                                 |
| `--port <n>`      | Where it listens, 4317 (what Settings → AI suggests)                               |
| `--tunnel`        | Reachable from the internet through a Cloudflare quick tunnel                      |
| `--ai codex`      | Codex on your ChatGPT login instead (`CURLYTAIL_AI=codex`)                         |
| `--model <name>`  | One model asked for every job (`CURLYTAIL_AI_MODEL`)                               |

- **`--studio`** answers `/api/build`, which the studio's `/api/ai/build` hands it. It saves as whoever asked, else as
  this machine.
- **`--tunnel`** needs no account, and gets a new address each run. It prints that address, and stops if the tunnel
  drops.

`GET /api/ping` answers its version, the AI it asks and its routes. While it runs it says what it's doing, in a timed
line each: the first time a studio reaches it, each request, its steps, and how it ended.

## Building for a studio

A deployed studio's server runs no model. Its `/api/ai/build` hands the build to the Curlytail AI the request names
(`"ai": { "url", "token" }`: this command, reached through `--tunnel`), with the caller's login. Started with
`--studio`, this builds it (`createBuilder`, in `@curlytail/ai/node`):

1. The library's app is loaded where it's installed (`kitFromApp`).
2. Widgets and a layout are asked for, and checked as the page does.
3. They're saved to the studio, and released when asked.

It saves as the login the request brings. Else it saves as this machine, from its environment (`serverHeaders()`):

- a client of the studio's OIDC provider, by client credentials (`CURLYTAIL_OIDC_ISSUER`, `CURLYTAIL_CLIENT_ID`,
  `CURLYTAIL_CLIENT_SECRET` and `CURLYTAIL_OIDC_AUDIENCE`), its token renewed as it runs;
- or a token it has, `CURLYTAIL_TOKEN`.

Where the studio has roles, each save is refused as the studio would refuse whoever it saves as. A person is at their
role in the library. This machine's client is at the role its token claims, in the libraries its client id is given (a
library's sharing).

## A kit's tools for an agent

```sh
curlytail-ai mcp --app https://app.example.com/curlytail [--studio https://studio.example.com]
```

This serves the kit of the app installed at `--app` as an MCP server on stdio (`@munsonlabs/mcpline`), for Claude
Code, Claude Desktop or an editor to run. It asks no AI. Its tools are:

- `describe_kit` and `list_samples`;
- `validate_widget`, against the library's components too;
- `edit_widget`.

They're held to the checks the studio holds its own AI to, so an agent's widget opens in the studio as if it had been
made there.

With `--studio`, the studio's libraries come too:

- `list_libraries` and `list_drafts`;
- `save_draft`, a valid widget only;
- `publish`, as the studio's Publish does: the drafts, layouts and look together in one release on Preview, so what's
  live never mixes one widget's new version with an old layout;
- `make_live`.

It signs in as `serve`'s builds do, from the environment. So an agent reaches only the libraries its client (or the
person whose `CURLYTAIL_TOKEN` it has) is shared, at that role. Each refusal is the studio's sentence.

```json
{ "mcpServers": { "curlytail": { "command": "npx", "args": ["curlytail-ai", "mcp", "--app", "https://app.example.com/curlytail"] } } }
```

`curlytail-ai schema --app …` prints the edits the kit allows, as a JSON Schema. `curlytail-ai edit <widget.json>
<edits.json | -> --app …` applies edits to a widget's file, and writes it back while it's valid.

## Comparing versions of the AI's rules

```sh
curlytail-ai eval https://example.com/feed.json https://example.org/feed.json --app https://app.example.com/curlytail
```

It builds a library for each feed as "based on their site" does (`evaluate`, in `@curlytail/ai/node`). It uses the kit
of the app installed at `--app`, and the model the AI's settings name (`--ai` and `--model`, as `serve`'s). It saves
nothing: no library, no draft, and no file but the app's studio entry kept in the temp folder, as every load keeps it.

- It prints a score for each feed as it's done (its widgets, components and variants, how much of the feed it draws,
  how many tries), then a total. `--json` prints them as JSON.
- It takes several feeds, because one site can flatter one version of the rules and not another.
- A feed that can't be built is scored as failed, with its reason. The rest still run, and it ends with 1.
- `--site` names the site whose look and outline each is built from, else each feed's own.
- `--cover kit` adds the kinds the app can send that a feed hasn't.

Each is a real build: minutes, and the model's time.

## In the API's dev server

`curlytailAiPlugin()` (`src/vite.ts`) is the same AI in `apps/api`'s dev server, for the studio calling it. It serves
its routes, and builds there for `/api/ai/build`, only for this machine. Node runs a Vite config's imports as they are,
so it imports only Node's, and loads the rest through the dev server at its first request.

## Published as one bundle

It's published on its own as `@curlytail/ai-cli`, so it runs with nothing else installed, from a preview before any
release:

```sh
npx https://pkg.pr.new/munsonlabs/curlytail/@curlytail/ai-cli@<commit> serve --origin https://studio.example.com
```

`vp run build` here bundles it into `dist/` (`vite.config.ts`'s `pack`), first building each package it carries.

- **`CARRIED`** is Curlytail's packages that aren't on npm yet, each from its own build: core, the sdk, the entries it
  uses of the ai, builds, extensions, releases and webviews modules, ghostwriter, sitereader, feedshape and mcpline.
- **`ON_NPM`** is what's installed with it: its `dependencies` (Vue, Hono, DOMPurify, fflate and sigil), and its
  optional peers. Those are Playwright, for reading a site's pictures, and the video player, which only drawing needs.

So the bundle holds one Curlytail, which an app's studio entry is handed as a studio's page hands it its own. A second
copy would make blocks and kits the entry can't use. When one of the carried packages is published, its line leaves
`CARRIED` and joins `dependencies`.

## In the repo

`bin/curlytail-ai.js` runs `src/cli.ts` through Vite where there's source, so a change runs with nothing built
(`npx curlytail-ai serve --origin http://localhost:5197`). Where there isn't, once installed, it runs the bundle,
`dist/cli.mjs`. `npm test` runs its tests with no model: a stand-in answers.
