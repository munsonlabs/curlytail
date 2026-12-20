<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/api-app.svg" width="176" height="176" alt="Curlytail API app">

# apps/api

</div>

The studio's API as it's deployed: [`@curlytail/server`](../../packages/server) with the modules that have a server
part (`src/modules.ts`: ai, a build handed to the Curlytail AI it names; builds, each library's apps; extensions, each
library's own blocks; releases, publishing), a Cloudflare Worker of its own over an R2 bucket, at an address of its
own. It answers `/api/*`, letting in only its OIDC provider's tokens, and `/published/*`, open to any app; anything else
is a 404. The studio's page ([`apps/studio`](../studio)) is static files elsewhere, calling it by its address, which it
answers with CORS (`STUDIO_ORIGINS`). Its module list and the studio's name the same modules, or `npm run checks` fails.

| File             | What it is                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/modules.ts` | `serverModules`, the modules' server parts                                                                                                                                                                                                                                                                                                                                                                  |
| `src/worker.ts`  | The Worker: `cloudflareWorker({ modules })` (`@curlytail/server/cloudflare`), its sign-in `oidcFromEnv()` or what's addressed to this machine, its CORS `STUDIO_ORIGINS`, its bucket `LIBRARIES`                                                                                                                                                                                                            |
| `wrangler.json`  | The Worker as wrangler deploys it: `curlytail-api` on the `curlytail-studio` bucket; `wrangler.preview.json`, a branch's (named by the deploy), on `curlytail-studio-previews`                                                                                                                                                                                                                              |
| `vite.config.ts` | On this machine: the server in Vite's dev server (`curlytailServer`, from source), its modules the Worker's (builds offering `CURLYTAIL_APP`, when it's set, as a new library's app), keeping what's published in `server/data/` (or the folder `STUDIO_DATA` names), answering the studio on 5197 (`STUDIO_ORIGINS`); with the Curlytail AI in it for this machine (`curlytailAiPlugin()`, from `packages/ai-cli`) |

## Running it

```bash
npm run dev          # the API on 5198, over files in server/data/, the studio on 5197 allowed to call it
npm run cloudflare   # the Worker as Cloudflare runs it (wrangler dev, with a local R2), on 8788
npm test             # the Worker, and pruning a branch's API
```

From the repo's root, `npm run dev:example` runs it beside the studio (5197) and the example's feed (5320), three
processes, as they're deployed. Addressed as `localhost` or `127.0.0.1`, it needs no login, as the machine is yours;
from any other host it asks for a token. Its files are in `server/data/` (git ignores it; delete it to start again):
a studio's libraries kept before the API was an app of its own are in `apps/studio/server/data/`, and move here as
they are (or `STUDIO_DATA` names that folder). Started with `OIDC_ISSUER` and `OIDC_AUDIENCE` set, as
`npm run dev:oidc` does, it lets in only that provider's tokens.

It answers the AI too, on your own login: sign in to Claude Code yourself (`claude`, then `/login`) and the editor's
Ask AI and Match a website work, with nothing to configure. `POST /api/ai/build` builds a whole library here with no
page open (`{ prompt, library, app?, feed | feeds | samples, publish?, live? }`), and `/api/ai/build/status` says how
it's going.

## Deploying it

From the repo's root, `vp run deploy api` (`buildtools/deploy/`), before the studio: it stops and names any setting it's
missing, makes the R2 bucket when it's missing, builds every package (the Worker bundles the modules' builds), and
deploys the Worker with `wrangler deploy`, its settings given as it's deployed: `STUDIO_ORIGINS`, the studio's
address, and each of its sign-in settings that's set (`OIDC_ISSUER`, `OIDC_AUDIENCE` or `OIDC_CLIENT_ID`, the
`OIDC_ALLOW_*` lists, the claims, the roles' `OIDC_ROLE_CLAIM` and `OIDC_ADMINS`: the
server's README). Then it checks from outside: `/api/health` answers 401 asking
for a bearer token and `/published/` doesn't; with the deploy's own client of the provider (`CURLYTAIL_CLIENT_ID`,
`CURLYTAIL_CLIENT_SECRET`), `/api/health` answers, and a `deploy-check.json` published as it reads back from
`/published/` with no login. With no `OIDC_ISSUER`, it lets nobody in but to what it publishes.

Its address is `https://curlytail-api.<the account's workers.dev subdomain>.workers.dev`, or `API_ADDRESS`, a domain
of its own, when that's set; the live studio's `studio.json` names it as its `api`, which the studio's deploy checks. The token needs **Workers Scripts** Edit and **Workers R2 Storage** Edit, and the
account R2 turned on.

`vp run deploy api --branch feat/dark-mode` deploys a branch's: a Worker of its own, `curlytail-api-feat-dark-mode`, on
the previews bucket (`curlytail-studio-previews`), in a folder named as Pages names the branch's alias
(`studios/feat-dark-mode/`), answering that branch's studio (`https://feat-dark-mode.curlytail.pages.dev`), so no
preview reaches the live API's files. `vp run deploy prune api --branch feat/dark-mode` deletes what it published,
then its Worker, saying how many; it never touches the live API, and refuses a folder that's empty or named `main`.
