<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/api-app.svg" width="176" height="176" alt="Curlytail API app">

# apps/api

</div>

The studio's API as it's deployed: [`@curlytail/studio`](../../packages/studio)'s server with the studio's modules, a
Cloudflare Worker of its own over an R2 bucket. An API of your own:
[Deploying a studio](https://curlytail-docs.pages.dev/guide/guides/deploying-a-studio).

| File             | What it is                                                                          |
| ---------------- | ----------------------------------------------------------------------------------- |
| `src/worker.ts`  | The Worker: `cloudflareWorker({ modules })` (`@curlytail/studio/server`)            |
| `wrangler.json`  | The Worker as wrangler deploys it: `curlytail-api` on the `curlytail-studio` bucket |
| `vite.config.ts` | On this machine: the server in Vite's dev server (`viteDevApi`, from source)        |

```bash
npm run dev          # the API on 5198, over files in server/data/, the studio on 5197 allowed to call it
npm run cloudflare   # the Worker as Cloudflare runs it (wrangler dev, with a local R2), on 8788
npm test             # the Worker, and pruning a branch's API
```

## Changing it

- It answers `/api/*` and `/mcp/*`, letting in only its OIDC provider's tokens, and `/published/*`, open to any app.
  `/.well-known/oauth-protected-resource/*` tells an agent's connector which provider signs it in. Anything else is a 404. With no `OIDC_ISSUER`, it lets nobody in but to what it publishes.
- Its modules are the studio's list, `studio-app/modules` (`apps/studio/src/modules.ts`). Under a Worker's export
  condition, and in its tsconfig, each `@curlytail/studio/modules/<name>` is that module's server part.
- It imports only `@curlytail/studio`'s entries and its peers, as an app outside would. CORS is `STUDIO_ORIGINS`, and
  its bucket `LIBRARIES`.
- Its `vite.config.ts` is the exception, for this machine alone: it reads every package from source, and adds the
  Curlytail AI's dev routes from `packages/ai-cli/src/vite.ts`, which no package exports.
- On this machine, addressed as `localhost` or `127.0.0.1`, it needs no login: `npm run cloudflare` sets
  `LET_IN_THIS_MACHINE`, which the deployed Worker never has. With `OIDC_ISSUER` and `OIDC_AUDIENCE`
  set, as `dev:example` and `dev:oidc` set them, it lets in only that provider's tokens.
- With `ANTHROPIC_API_KEY`, a secret, it answers the AI's calls itself on the Claude API (the AI module's
  `src/hosted/`). The deploy sets it with `wrangler secret put`, never as a var.
- `AI_DAILY_LIMIT` is the tokens each person may spend a day on it, a whole number; unset, no limit. Set wrong, the AI
  answers nothing until it's put right.
- In dev it keeps its libraries in `server/data/` (git ignores it), or the folder `STUDIO_DATA` names. Builds
  offers `CURLYTAIL_APP` as a new library's app, and the Curlytail AI runs on the login of whoever runs it.
- In dev, builds and extensions read addresses on this machine (`onThisMachine`). The Worker, under
  `npm run cloudflare` too, reads only public ones.
- `wrangler.preview.json` is a branch's Worker, `curlytail-api-<branch>` on `curlytail-studio-previews`, its files in
  `studios/<alias>/` so no preview reaches the live API's.

## Deploying it

`vp run deploy api` from the repo's root, before the studio ([`buildtools/deploy`](../../buildtools/deploy)). It makes
the bucket when it's missing, builds every package, deploys the Worker with its settings, and checks from outside that
the API asks for a token and the deploy's own client gets in and publishes.

- Its settings are `STUDIO_ORIGINS`, each of the studio's sign-in settings that's set (`apps/studio`'s README), and
  `AI_DAILY_LIMIT` when it's set. `ANTHROPIC_API_KEY` goes as a secret when it's set; when it's not, the deploy deletes
  the one the Worker kept.
- Its address is `https://curlytail-api.<subdomain>.workers.dev`, or the domain `API_ADDRESS` names.
- The token needs **Workers Scripts** Edit, **Workers R2 Storage** Edit and **Cloudflare Pages** Edit, as it makes the
  studio's Pages project too. The account needs R2 turned on once.
