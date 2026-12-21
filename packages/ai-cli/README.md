<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/ai-cli.svg" width="176" height="176" alt="Curlytail AI command">

# packages/ai-cli

</div>

`@curlytail/ai-cli`, the `curlytail-ai` command: the Curlytail AI on your own `claude` login, for a studio hosted
elsewhere. It answers the studio's pages, builds its libraries, and serves a kit's tools to an agent.

```sh
npx https://pkg.pr.new/munsonlabs/curlytail/@curlytail/ai-cli@main serve --origin https://studio.example.com
```

Its commands and options, connecting it to a studio, building for one, and its MCP server: in the docs,
[AI command](https://curlytail-docs.pages.dev/ai-command/getting-started/introduction).

| Entry                                       | What it is                                                                                        |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `curlytail-ai` (bin, `bin/curlytail-ai.js`) | The command: `serve`, `mcp`, `schema`, `edit` and `eval`; `curlytail-ai` alone says how it's used |

## Changing it

- `serve` answers with the AI module's routes (`@curlytail/ai/node`), and builds with its `createBuilder`; `eval` is
  its `evaluate`. What the AI asks and checks is the module's, not this command's.
- What keeps `serve` the studio's alone (127.0.0.1 only, its token on every request, only the `--origin` given) is
  held by `test/serve.spec.ts`. Its token is never an argument, where the shell's history would show it.
- A build runs its app's studio entry here, so `serve` loads only the apps named by `--app`, and the dev server's AI
  only apps on this machine.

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

- So the bundle holds one Curlytail, which an app's studio entry is handed as a studio's page hands it its own. A
  second copy would make blocks and kits the entry can't use.
- When one of the carried packages is published, its line leaves `CARRIED` and joins `dependencies`.

## In the repo

`bin/curlytail-ai.js` runs `src/cli.ts` through Vite where there's source, so a change runs with nothing built
(`npx curlytail-ai serve --origin http://localhost:5197`). Where there isn't, once installed, it runs the bundle,
`dist/cli.mjs`. `npm test` runs its tests with no model: a stand-in answers.
