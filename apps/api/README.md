<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/api-app.svg" width="176" height="176" alt="Curlytail API app">

# apps/api

</div>

The studio's API as it's deployed: [`@curlytail/studio`](../../packages/studio)'s server with the studio's modules
(`apps/studio/src/modules.ts`), each its server part here. It's a Cloudflare Worker of its own over an R2 bucket, at an
address of its own.

- It answers `/api/*`, letting in only its OIDC provider's tokens.
- It answers `/published/*`, open to any app.
- Anything else is a 404.

The studio's page ([`apps/studio`](../studio)) is static files elsewhere, calling it by its address. The API answers it
with CORS (`STUDIO_ORIGINS`). It imports only `@curlytail/studio`'s entries and its peers, as an app outside would.

| File             | What it is                                                                          |
| ---------------- | ----------------------------------------------------------------------------------- |
| `src/worker.ts`  | The Worker: `cloudflareWorker({ modules })` (`@curlytail/studio/server`)            |
| `wrangler.json`  | The Worker as wrangler deploys it: `curlytail-api` on the `curlytail-studio` bucket |
| `vite.config.ts` | On this machine: the server in Vite's dev server (`curlytailServer`, from source)   |

**`src/worker.ts`.** Its modules are the studio's list, imported from `apps/studio/src/modules.ts`. Under a Worker's
export condition, each `@curlytail/studio/modules/<name>` is that module's server part:

- ai: a build handed to the Curlytail AI it names;
- builds: each library's apps;
- extensions: each library's own blocks;
- releases: publishing;
- the inspector, layouts and webviews, which have none, their names alone.

Its tsconfig names the `node` condition, so TypeScript reads each module as its server part too. Its sign-in is
`oidcFromEnv()`, or what's addressed to this machine. Its CORS is `STUDIO_ORIGINS`, and its bucket `LIBRARIES`.

**`wrangler.json`.** Beside it, `wrangler.preview.json` is a branch's Worker (named by the deploy), on
`curlytail-studio-previews`.

**`vite.config.ts`.**

- Its modules are the Worker's, read as their server halves (`serverPackagesFromSource`). Builds offers
  `CURLYTAIL_APP` as a new library's app, when it's set.
- It keeps what's published in `server/data/`, or the folder `STUDIO_DATA` names.
- It answers the studio on 5197 (`STUDIO_ORIGINS`), and `npm run dev:example` adds the newsroom on 5330.
- It has the Curlytail AI in it for this machine (`curlytailAiPlugin()`, from `packages/ai-cli`).

## Running it

```bash
npm run dev          # the API on 5198, over files in server/data/, the studio on 5197 allowed to call it
npm run cloudflare   # the Worker as Cloudflare runs it (wrangler dev, with a local R2), on 8788
npm test             # the Worker, and pruning a branch's API
```

From the repo's root, `npm run dev:example` runs it beside the studio (5197), the example's feed (5320) and its newsroom
(5330), as they're deployed. It answers the studio's and the newsroom's addresses, and lets in only the newsroom's
stand-in provider's tokens.

- Addressed as `localhost` or `127.0.0.1`, it needs no login, as the machine is yours. From any other host it asks for
  a token.
- Its files are in `server/data/`. Git ignores it; delete it to start again. A studio's libraries kept before the API
  was an app of its own are in `apps/studio/server/data/`. They move here as they are, or `STUDIO_DATA` names that
  folder.
- Started with `OIDC_ISSUER` and `OIDC_AUDIENCE` set, as `npm run dev:example` and `npm run dev:oidc` do, it lets in
  only that provider's tokens.

- It answers the AI too, on the login of whoever runs it (in the docs: [The AI](https://curlytail-docs.pages.dev/studio-package/the-studio/ai)).
  `POST /api/ai/build` builds a whole library with no page open
  (`{ prompt, library, app?, feed | feeds | samples, publish?, live? }`), and `/api/ai/build/status` says how it's going.

## Deploying it

The live API's deploy, from the repo's root: `vp run deploy api` (`buildtools/deploy/`), before the studio. An API of
your own is in the docs: [Deploying a studio](https://curlytail-docs.pages.dev/guide/guides/deploying-a-studio). It:

1. stops and names any setting it's missing;
2. makes the R2 bucket when it's missing;
3. builds every package (the Worker bundles `@curlytail/studio`'s build);
4. deploys the Worker with `wrangler deploy`, its settings given as it's deployed.

Those settings are `STUDIO_ORIGINS`, the studio's address, and each of its sign-in settings that's set: `OIDC_ISSUER`,
`OIDC_AUDIENCE` or `OIDC_CLIENT_ID`, the `OIDC_ALLOW_*` lists, the claims, and the roles' `OIDC_ROLE_CLAIM` and
`OIDC_ADMINS` (the server's README). Then it checks from outside:

- `/api/health` answers 401, asking for a bearer token, and `/published/` doesn't.
- With the deploy's own client of the provider (`CURLYTAIL_CLIENT_ID`, `CURLYTAIL_CLIENT_SECRET`), `/api/health`
  answers. A `deploy-check.json` it publishes reads back from `/published/` with no login.

- With no `OIDC_ISSUER`, it lets nobody in, except to what it publishes.
- Its address is `https://curlytail-api.<the account's workers.dev subdomain>.workers.dev`, or the domain
  `API_ADDRESS` names. The live studio's `studio.json` names it as its `api`, which the studio's deploy checks.
- The token needs **Workers Scripts** Edit and **Workers R2 Storage** Edit, and the account needs R2 turned on.

### A branch's API

- `vp run deploy api --branch feat/dark-mode` deploys a Worker of its own, `curlytail-api-feat-dark-mode`, on the
  previews bucket (`curlytail-studio-previews`).
- Its files are in a folder named as Pages names the branch's alias (`studios/feat-dark-mode/`). It answers that
  branch's studio (`https://feat-dark-mode.curlytail.pages.dev`), so no preview reaches the live API's files.
- `vp run deploy prune api --branch feat/dark-mode` deletes what it published, then its Worker, saying how many. It
  never touches the live API, and refuses a folder that's empty or named `main`.
