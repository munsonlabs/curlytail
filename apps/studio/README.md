<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/studio-app.svg" width="176" height="176" alt="Curlytail Studio app">

# apps/studio

</div>

The studio as it's deployed: [`@curlytail/studio`](../../packages/studio)'s `createStudioApp` with the modules it lists
(`src/modules.ts`), built to plain static files, on Cloudflare Pages at `curlytail.pages.dev`, signing its editors in
with the studio's OIDC provider and calling its API, [`apps/api`](../api), at that app's address (`VITE_STUDIO_API`).
A module left out of its list and the API's is gone, from the pages and the server alike, and `npm run checks` fails
when the two lists name different modules.

This app is the page and the glue: the studio and the server are the packages', and the page only ever asks its API, so
the page moves to any static host as it is (one that answers an address it hasn't a file for with `index.html`, for
the studio's router), and the API to any host the server runs on.

| File                 | What it is                                                                                                                                                                                                                                                                                                                                                                                                                       |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`, `src/` | The studio's page (`src/README.md`): `createStudioApp` with `src/modules.ts`'s modules, its API at `VITE_STUDIO_API`, each library edited with the app it names (`@curlytail/builds`, Settings → Apps), and one built in for a library naming none when `VITE_APP_ADDRESS` names it. The icons the studio names are built in by the packages that name them; any other is fetched from `lucide-static`, and nothing from Iconify |
| `vite.config.ts`     | The page's dev server and build, the packages read from source                                                                                                                                                                                                                                                                                                                                                                   |
| `.env.development`   | `VITE_STUDIO_API`, the API on this machine (`http://localhost:5198`), for `npm run dev`; a `VITE_STUDIO_API` in the process's environment wins over it                                                                                                                                                                                                                                                                           |
| `oidc/`              | `npm run dev:oidc`: the stories loop signing in through a stand-in OIDC provider in Docker (`oidc/README.md`)                                                                                                                                                                                                                                                                                                                    |

## Running it

```bash
npm run dev          # the page on 5197, calling the API on 5198 (apps/api's npm run dev)
npm test             # its modules and the API's, and the deploy's refusals and settings
npm run test:loop    # the whole loop in Chromium: the stories feed's, the API's and this dev server on free ports, a widget edited, published and drawn by the feed (test/loop/)
```

Each library is edited with its own app, the one it names in **Settings → Apps**: the address of the folder holding
the app's `app.json` (the stories app's is `<its address>/curlytail`). The studio, its API and the app run apart, as
they're deployed. So the whole loop is three dev servers, from the repo's root:

```bash
npm run dev:stories   # the API on 5198, the studio on 5197, the stories feed on 5320
```

then, in the studio at `http://localhost:5197`, **New library**, and on the page that says it names no app, its
address: `http://localhost:5320/curlytail`, the stories feed's dev install (a built feed's is
`http://localhost:5321/curlytail`, after `npm run build && npm run preview` in the feed). The library opens with that
app's kit and samples (**Apply template** starts it with the app's widgets), and the page reloads onto each new build
of it. Called `stories`, published and made live, it's what the feed draws, read from the API, which the feed's
install names. Start the API with `CURLYTAIL_APP=http://localhost:5320/curlytail` and a library naming none offers it
in a click. A library naming none is edited with the app built in, when the studio's built with one:
`VITE_APP_ADDRESS`, which `npm run dev` leaves empty, and the deploy sets to the live stories app's install
(`https://curlytail-app.pages.dev/curlytail`).

On this machine nobody signs in: the API answers what's addressed to `localhost` (`apps/api`'s README).

## Signing in

Built with a provider, the studio signs a person in before it reads anything (`signIn`, `@curlytail/studio`), and its
API lets in only that provider's tokens (`oidcFromEnv()`, `@curlytail/server`), so the provider is any that speaks
OIDC, swapped by settings alone. The page's, each read as it's built:

| Setting                        | What it is                                                                                                                |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `VITE_OIDC_ISSUER`             | The provider's issuer, whose `/.well-known/openid-configuration` says the rest                                            |
| `VITE_OIDC_CLIENT_ID`          | The studio's client at the provider: a single-page app, its redirect and sign-out addresses the studio's own              |
| `VITE_OIDC_AUDIENCE`           | The API the token is asked for, the one the server checks                                                                 |
| `VITE_OIDC_AUDIENCE_PARAMETER` | Optional: what the provider calls that parameter, when it isn't RFC 8707's `resource`                                     |
| `VITE_OIDC_SCOPE`              | Optional: the scopes asked for, `openid email profile offline_access` unless set (`offline_access` for the refresh token) |

The API's are its own settings (`OIDC_ISSUER`, `OIDC_AUDIENCE` or `OIDC_CLIENT_ID`, and who's allowed: the
server's README). With neither, as `npm run dev` here, nobody's signed in and the API answers what's addressed to this
machine. `npm run dev:oidc`, from the repo's root, runs the whole loop signed in, with a provider in Docker
(`oidc/README.md`).

## Deploying it

From the repo's root, `vp run deploy api`, then `vp run deploy studio` (`buildtools/deploy/`, whose README lists its
parts): the API first ([`apps/api`](../api)), told the studio's address for CORS, then the studio, which stops and
names any setting it's missing, makes the Pages project (`curlytail`) when it's missing, builds the page (with
`VITE_STUDIO_API`, the API's address; `VITE_APP_ADDRESS`, the stories app's install, for a library naming no app; and
the provider it signs in with) and deploys it with `wrangler pages deploy`, as the static sites are, then checks the
page answers. Run again, each updates what's there.

| Needs                                                  | What it is                                                                                                                                       |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `CLOUDFLARE_API_TOKEN`                                 | A token with the permissions below (dashboard → My Profile → API Tokens)                                                                         |
| `CLOUDFLARE_ACCOUNT_ID`                                | On the dashboard's home page                                                                                                                     |
| `OIDC_ISSUER`, `OIDC_AUDIENCE`                         | The provider people sign in with, and the API its tokens are asked for (`OIDC_CLIENT_ID` instead, for a provider whose tokens carry no audience) |
| `OIDC_STUDIO_CLIENT_ID`                                | The page's client at the provider: a single-page app, its redirect and sign-out addresses the studio's and its previews'                         |
| `OIDC_ALLOW_EMAILS`, `_DOMAINS`, `_GROUPS`, `_CLIENTS` | The API's, optional: who of the provider's may in, each a list separated by commas; with none, anyone it signs in                                |
| `CURLYTAIL_CLIENT_ID`, `CURLYTAIL_CLIENT_SECRET`       | The API's, optional: the deploy's own client of the provider (client credentials), for its publishing check; allow it with `OIDC_ALLOW_CLIENTS`  |

The token, on your account: **Cloudflare Pages** Edit, **Workers Scripts** Edit and **Workers R2 Storage** Edit. The
account needs R2 turned on, once, in the dashboard.

A preview is a Pages preview deployment, at its branch's own address (`feat-dark-mode.curlytail.pages.dev`), calling
that branch's own API (`curlytail-api-feat-dark-mode`, on the previews bucket: `apps/api`'s README), so no preview can
reach the live studio's files. Each signs in with the same provider, so its client takes every preview's address
(`*.curlytail.pages.dev`) as a redirect. `vp run deploy api --branch feat/dark-mode` and
`vp run deploy studio --branch feat/dark-mode` deploy the branch's, as GitHub does, and
`vp run deploy prune --branch feat/dark-mode` deletes them: its API (what it published first, then the Worker), then
the studio's previews, saying how many of each. It never reaches the live studio's bucket.

From GitHub, **Deploy studio** (`.github/workflows/deploy-studio.yml`) runs both, the API then the studio, in the
`studio` environment (so a deploy can wait for someone's approval):

- `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and the deploy's client's `CURLYTAIL_CLIENT_ID` and
  `CURLYTAIL_CLIENT_SECRET` if you made one, as repository secrets (Settings → Secrets and variables → Actions); the
  `OIDC_*` settings above as variables;
- run it by hand from the Actions tab, naming a branch for its preview or not, or set the repository variable `DEPLOY_STUDIO` to
  `true` and every green push to `main` deploys the live one;
- set the repository variable `DEPLOY_PREVIEWS` to `true` and every green push to another branch deploys that
  branch's preview (Branch), and deleting the branch takes it down (**Prune previews**,
  `.github/workflows/prune-previews.yml`, which you can also run by hand, naming the branch).
