<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/studio-app.svg" width="176" height="176" alt="Curlytail Studio app">

# apps/studio

</div>

The studio as it's deployed: [`@curlytail/studio`](../../packages/studio)'s `createStudioApp` with the modules
`src/modules.ts` lists, built to plain static files on Cloudflare Pages at `curlytail.pages.dev`. A studio of your own:
[Deploying a studio](https://curlytail-docs.pages.dev/guide/guides/deploying-a-studio).

| File                 | What it is                                                                              |
| -------------------- | --------------------------------------------------------------------------------------- |
| `index.html`, `src/` | The studio's page (`src/README.md`)                                                     |
| `vite.config.ts`     | The page's dev server and build, the packages read from source, each module's page half |
| `devStudioJson.ts`   | `/studio.json` on this machine, from the dev server's environment                       |
| `public/_headers`    | `/studio.json` served `no-cache` on Pages, so a change reaches every page at once       |
| `oidc/`              | `npm run dev:oidc`: the example's loop signing in through a stand-in OIDC provider      |

```bash
npm run dev          # the page on 5197, calling the API on 5198 (apps/api's npm run dev), nobody signed in
npm test             # its modules, and the deploy's refusals and settings
npm run test:loop    # the whole loop in Chromium: a widget edited, published and drawn by the example's feed (test/loop/)
```

## Changing it

- It imports only `@curlytail/studio`'s entries and its peers, as an app outside the repo would. Its list of modules
  is the API's too (`studio-app/modules`), so a module left out is gone from the pages and the server alike.
- The page only ever asks its API, so it moves to any static host as it is. The host must answer an address it has no
  file for with `index.html`, for the studio's router.
- The API's address and the sign-in are read from `/studio.json` as the page starts, so one build is any studio. A
  build never takes `studio.json` in by itself: the deploy makes it from the API's settings and puts it in the build.
- `devStudioJson.ts` names the API at `STUDIO_API` (else 5198), and the provider when `dev:oidc` sets
  `STUDIO_OIDC_ISSUER`, `STUDIO_OIDC_CLIENT_ID` and `STUDIO_OIDC_AUDIENCE`.
- A library naming no app is edited with `VITE_APP_ADDRESS`'s, empty in dev. The deploy sets it to the live example
  app's install, and `dev:example` starts the API with `CURLYTAIL_APP` so a new library offers the feed's.
- The icons the studio names are built in by the packages that name them. Any other is fetched from `lucide-static`,
  and nothing from Iconify.

## Deploying it

The live studio deploys from the repo's root with `vp run deploy api`, then `vp run deploy studio`
([`buildtools/deploy`](../../buildtools/deploy) says what each step does). The studio's `studio.json` is made from the
API's settings: its address, and `OIDC_ISSUER`, `OIDC_CLIENT_ID` and `OIDC_AUDIENCE`. Without an issuer and a client,
it stops, as it never deploys a studio nobody signs in to.

| Needs                                                  | What it is                                                                  |
| ------------------------------------------------------ | --------------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`                                 | A token with the permissions `apps/api`'s README lists, and Pages Edit      |
| `CLOUDFLARE_ACCOUNT_ID`                                | On the dashboard's home page                                                |
| `OIDC_ISSUER`, `OIDC_AUDIENCE`                         | The provider people sign in with, and the API its tokens are asked for      |
| `OIDC_CLIENT_ID`                                       | The studio page's client of that provider                                   |
| `API_ADDRESS`                                          | Optional: the live API's own domain, in place of its workers.dev address    |
| `OIDC_ALLOW_EMAILS`, `_DOMAINS`, `_GROUPS`, `_CLIENTS` | The API's, optional: who of the provider's may come in                      |
| `CURLYTAIL_CLIENT_ID`, `CURLYTAIL_CLIENT_SECRET`       | The API's, optional: the deploy's own client of the provider, for its check |
| `OIDC_ROLE_CLAIM`                                      | The API's, optional: a claim of the provider's tokens holding a role        |
| `OIDC_ADMINS`                                          | The API's, optional: who's an admin whatever their token says               |

- With no `OIDC_AUDIENCE`, for a provider whose tokens carry none, the API checks a token's client is `OIDC_CLIENT_ID`.
  With `API_ADDRESS` set, `studio.json`'s `api` is it.
- `OIDC_ALLOW_EMAILS` and `OIDC_ADMINS` are secrets, so a public repo's logs don't show them. With no allow list,
  anyone the provider signs in is let in; with no role claim and no admins, everyone let in is an admin.
- The deploy's own client publishes in its check, so allow it with `OIDC_ALLOW_CLIENTS` and, with roles, make it a
  publisher.
- **A branch's preview** is its Pages preview (`feat-dark-mode.curlytail.pages.dev`), calling that branch's own API on
  the previews bucket. The provider's client takes `*.curlytail.pages.dev` as a redirect.
- **From GitHub**, Deploy studio runs both in the `studio` environment, so a deploy can wait for approval. Its
  secrets are the Cloudflare ones and the deploy's client, and the `OIDC_*` settings are variables.
- The live studio deploys only from `main`: run by hand from another branch, Deploy studio stops unless it's given
  that branch, to deploy its preview.
- `DEPLOY_STUDIO=true` deploys every green push to `main`. `DEPLOY_PREVIEWS=true` deploys every other branch's preview,
  and Prune previews takes it down when the branch is deleted.
