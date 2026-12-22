<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/studio-app.svg" width="176" height="176" alt="Curlytail Studio app">

# apps/studio

</div>

The studio as it's deployed: [`@curlytail/studio`](../../packages/studio)'s `createStudioApp` with the modules it lists
(`src/modules.ts`), built to plain static files. It's on Cloudflare Pages at `curlytail.pages.dev`. It signs its editors
in with the studio's OIDC provider, and calls its API, [`apps/api`](../api), at that app's address. Both are read from
`/studio.json` on its own address as the page starts, so one build is any studio.

It imports only `@curlytail/studio`'s entries and its peers, as an app outside the repo would, read from source here.
Its list of modules is the API's too. A module left out of it is gone, from the pages and the server alike.

- This app is the page and the glue: the studio and the server are the packages', and the page only ever asks its API.
- So the page moves to any static host as it is, and the API to any host the server runs on.
- The static host must answer an address it has no file for with `index.html`, for the studio's router.

| File                 | What it is                                                                              |
| -------------------- | --------------------------------------------------------------------------------------- |
| `index.html`, `src/` | The studio's page (`src/README.md`)                                                     |
| `vite.config.ts`     | The page's dev server and build, the packages read from source, each module's page half |
| `devStudioJson.ts`   | `/studio.json` on this machine, never the committed file                                |
| `studio.json`        | The live studio's config, committed: its API's address and its provider (below)         |
| `public/_headers`    | `/studio.json` served `no-cache` on Pages, so a change reaches every page at once       |
| `oidc/`              | `npm run dev:oidc`: the example's loop signing in through a stand-in OIDC provider      |

- **The page** is `createStudioApp` with `src/modules.ts`'s modules. Its API and sign-in are `/studio.json`'s.
- Each library is edited with the app it names (builds, Settings → Apps). A library naming none is edited
  with the app built in, when `VITE_APP_ADDRESS` names one.
- The icons the studio names are built in by the packages that name them. Any other is fetched from `lucide-static`,
  and nothing from Iconify.
- **`devStudioJson.ts`**, which the dev server answers `/studio.json` with, names the API at `STUDIO_API` (else on
  5198). When `dev:oidc` sets `STUDIO_OIDC_ISSUER`, `STUDIO_OIDC_CLIENT_ID` and `STUDIO_OIDC_AUDIENCE`, it names that
  provider.
- **`studio.json`.** The deploy checks it and puts it in the build. A build never takes it in by itself.
- **`oidc/`** has its own README (`oidc/README.md`). The provider runs in Docker.

## Running it

```bash
npm run dev          # the page on 5197, calling the API on 5198 (apps/api's npm run dev)
npm test             # its modules, and the deploy's refusals and settings
npm run test:loop    # the whole loop in Chromium: the example's feed's, the API's and this dev server on free ports, a widget edited, published and drawn by the feed (test/loop/)
npm run dev:example  # from the repo's root: the API on 5198, the studio on 5197, the example's feed on 5320 and newsroom on 5330
```

In the docs: [Run a studio](https://curlytail-docs.pages.dev/guide/getting-started/running-a-studio), a library made for the
example app and drawn by its feed.

- `npm run dev:example` starts the API with `CURLYTAIL_APP=http://localhost:5320/curlytail`, so a library naming no app
  offers it in a click. A built feed's install is `http://localhost:5321/curlytail`.
- `npm run dev:example` signs the studio in through the example's newsroom's stand-in provider
  (`http://localhost:5330/oidc`, `apps/example/dev.ts`), and its API lets in only that provider's tokens.
- `VITE_APP_ADDRESS`, the app a library naming none is edited with, is empty for `npm run dev`. The deploy sets it to
  the live example app's install (`https://curlytail-app.pages.dev/curlytail`).
- With `npm run dev` alone, nobody signs in. The dev server's `/studio.json` names no provider, and the API answers
  what's addressed to `localhost` (`apps/api`'s README).

## Its config: studio.json

As it starts, before anything else, the page reads `/studio.json` from its own address (`readStudioConfig`,
`@curlytail/studio`). It reads it afresh each time, and nothing in the page's address changes what it says:

```json
{
  "api": "https://api.example.com",
  "oidc": {
    "issuer": "https://auth.example.com",
    "clientId": "the studio's client id at the provider",
    "audience": "https://api.example.com"
  }
}
```

| Field                    | What it is                                                                     |
| ------------------------ | ------------------------------------------------------------------------------ |
| `api`                    | Its API's address; the page's own when it's left out                           |
| `oidc.issuer`            | The provider's issuer, whose `/.well-known/openid-configuration` says the rest |
| `oidc.clientId`          | The studio's client at the provider                                            |
| `oidc.audience`          | The API the token is asked for, the one the API checks (`OIDC_AUDIENCE`)       |
| `oidc.audienceParameter` | Optional: what the provider calls that parameter, if not RFC 8707's `resource` |
| `oidc.scope`             | Optional: the scopes asked for                                                 |

- The studio's client is a single-page app, whose redirect and sign-out addresses are the studio's own.
- `oidc.audience` is left out for a provider whose tokens carry none.
- `oidc.scope` is `openid email profile offline_access` unless set. `offline_access` is for the refresh token.

- With `oidc`, the studio signs a person in before it reads anything (`signIn`). Its API lets in only that provider's
  tokens (`oidcFromEnv()`, `@curlytail/server`), by settings of its own, so the provider is swapped by settings alone.
- With no file (a 404), its API is its own address and nobody signs in.
- An `api` or `oidc.issuer` that isn't `https://` is refused with a sentence on the page, as is a file that isn't this
  shape. Only `http://localhost` and `http://127.0.0.1` are allowed without `https://`.
- It holds no secret. `apps/studio/studio.json` is the live studio's, committed, and never in `public/`: the deploy puts
  it in the build. Hosting the studio yourself is in the docs:
  [Deploying a studio](https://curlytail-docs.pages.dev/guide/guides/deploying-a-studio).
- On this machine the dev server answers `/studio.json` itself (`devStudioJson.ts`), never with the committed file.

## Deploying it

The live studio's deploy, from the repo's root: `vp run deploy api`, then `vp run deploy studio` (`buildtools/deploy/`,
whose README lists its parts). A studio of your own is in the docs:
[Deploying a studio](https://curlytail-docs.pages.dev/guide/guides/deploying-a-studio).

The API goes first ([`apps/api`](../api)), told the studio's address for CORS. Then the studio's deploy, which updates
what's there when run again:

1. stops and names any setting it's missing;
2. checks the committed `studio.json` (below);
3. makes the Pages project (`curlytail`) when it's missing;
4. builds the page, with `VITE_APP_ADDRESS`, the example app's install, for a library naming no app;
5. puts `studio.json` in the build;
6. deploys it with `wrangler pages deploy`, as the static sites are;
7. checks the page answers.

Before anything is deployed, it holds the committed `studio.json` to its API's settings, and stops with a sentence
naming both values where they differ:

- `oidc.issuer` against `OIDC_ISSUER`;
- `oidc.audience` against `OIDC_AUDIENCE`, or, with no audience, `oidc.clientId` against `OIDC_CLIENT_ID`;
- the live studio's `api` against the live API's address (`API_ADDRESS`, else its workers.dev one).

With no `oidc.issuer` or `oidc.clientId` filled in, as it's committed until the live provider is chosen, it refuses to
deploy at all: it never deploys a studio nobody signs in to. To configure it, fill in and commit `studio.json`, and set
the same provider as the API's `OIDC_*` settings.

| Needs                                                  | What it is                                                                  |
| ------------------------------------------------------ | --------------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`                                 | A token with the permissions below (dashboard → My Profile → API Tokens)    |
| `CLOUDFLARE_ACCOUNT_ID`                                | On the dashboard's home page                                                |
| `OIDC_ISSUER`, `OIDC_AUDIENCE`                         | The provider people sign in with, and the API its tokens are asked for      |
| `API_ADDRESS`                                          | Optional: the live API's own domain, in place of its workers.dev address    |
| `OIDC_ALLOW_EMAILS`, `_DOMAINS`, `_GROUPS`, `_CLIENTS` | The API's, optional: who of the provider's may come in                      |
| `CURLYTAIL_CLIENT_ID`, `CURLYTAIL_CLIENT_SECRET`       | The API's, optional: the deploy's own client of the provider, for its check |
| `OIDC_ROLE_CLAIM`                                      | The API's, optional: a claim of the provider's tokens holding a role        |
| `OIDC_ADMINS`                                          | The API's, optional: who's an admin whatever their token says               |

- **`OIDC_AUDIENCE`.** Use `OIDC_CLIENT_ID` instead, for a provider whose tokens carry no audience.
- **`API_ADDRESS`.** When it's set, `studio.json`'s `api` must be it.
- **`OIDC_ALLOW_*`.** Each is a list separated by commas. `OIDC_ALLOW_EMAILS` is a secret, so a public repo's logs
  don't show it. With none, anyone the provider signs in is let in.
- **`CURLYTAIL_CLIENT_*`** are client credentials, for the deploy's publishing check. Allow the client with
  `OIDC_ALLOW_CLIENTS`. With roles, give it the publisher role in its token's claim or name it in `OIDC_ADMINS`, as its
  check publishes.
- **`OIDC_ROLE_CLAIM`.** The role is `viewer`, `editor`, `publisher` or `admin`. A token with none is a viewer's.
- **`OIDC_ADMINS`** is a list of emails, `@domains`, groups and client ids. It's a secret, so a public repo's logs don't
  show it. With neither it nor the claim, everyone let in is an admin.

The token, on your account, needs **Cloudflare Pages** Edit, **Workers Scripts** Edit and **Workers R2 Storage** Edit.
The account needs R2 turned on, once, in the dashboard.

### Previews

- A preview is a Pages preview deployment at its branch's own address (`feat-dark-mode.curlytail.pages.dev`).
- Its `studio.json` is the committed one, with `api` that branch's own API (`curlytail-api-feat-dark-mode`, on the
  previews bucket: `apps/api`'s README). So no preview can reach the live studio's files.
- Each signs in with the same provider, so its client takes every preview's address (`*.curlytail.pages.dev`) as a
  redirect.
- `vp run deploy api --branch feat/dark-mode` and `vp run deploy studio --branch feat/dark-mode` deploy the branch's, as
  GitHub does.
- `vp run deploy prune --branch feat/dark-mode` deletes them: its API (what it published first, then the Worker), then
  the studio's previews, saying how many of each. It never reaches the live studio's bucket.

### From GitHub

**Deploy studio** (`.github/workflows/deploy-studio.yml`) runs both, the API then the studio, in the `studio`
environment, so a deploy can wait for someone's approval.

- Add `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and the deploy's client's `CURLYTAIL_CLIENT_ID` and
  `CURLYTAIL_CLIENT_SECRET` if you made one, as repository secrets (Settings → Secrets and variables → Actions). Add the
  `OIDC_*` settings above as variables.
- Run it by hand from the Actions tab, naming a branch for its preview or not. Or set the repository variable
  `DEPLOY_STUDIO` to `true`, and every green push to `main` deploys the live one.
- Set the repository variable `DEPLOY_PREVIEWS` to `true`, and every green push to another branch deploys that branch's
  preview (Branch). Deleting the branch takes it down (**Prune previews**, `.github/workflows/prune-previews.yml`, which
  you can also run by hand, naming the branch).
