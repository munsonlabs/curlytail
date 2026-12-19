<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/studio-app.svg" width="176" height="176" alt="Curlytail Studio app">

# apps/studio

</div>

The studio as it's deployed: [`@curlytail/studio`](../../packages/studio)'s `createStudioApp` with the modules it lists
(`src/modules.ts`), built to static files, and its server, [`@curlytail/server`](../../packages/server), with the same
modules (`functions/[[path]].ts`), which answers only `/api/*` and `/published/*`, locked to its editors, with
`/published/` left open for apps to read what's published. It runs on Cloudflare Pages, at `curlytail.pages.dev`: the
page as the static files Pages serves, signing its editors in with the studio's OIDC provider, the server a Function
over an R2 bucket letting in only that provider's tokens. A module
left out of both lists is gone, from the pages and the server alike, and `npm run checks` fails when the two lists name
different modules.

This app is the page and the glue: the studio and the server are the packages', and the page only ever asks its API, so
the page moves to any static host as it is, and the server to any host the package runs on.

| File                    | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`, `src/`    | The studio's page (`src/README.md`): `createStudioApp` with `src/modules.ts`'s modules, each library edited with the app it names (`@curlytail/builds`, Settings → Apps), and one built in for a library naming none when `VITE_APP_ADDRESS` names it. The icons the studio names are built in by the packages that name them; any other is fetched from `lucide-static`, and nothing from Iconify                                                                                                                                                                                                    |
| `vite.config.ts`        | The dev server, with the Curlytail AI in it for this machine (`curlytailAiPlugin()`, from `packages/ai-cli`: Claude Code on the login of whoever runs it, or Codex with `CURLYTAIL_AI=codex`, and `/api/ai/build` building a library here), and the server in it (`curlytailServer` from `@curlytail/server/node`, loaded by the dev server from source, as the server imports the sdk and a config's own imports read only what's built), its modules the Function's (builds offering `CURLYTAIL_APP`, when it's set, as a new library's app), keeping what's published in `server/data/`, which git ignores |
| `functions/[[path]].ts` | Where Pages looks for the server: `serverModules` (ai, a build handed to the Curlytail AI it names; builds, each library's apps; extensions, each library's own blocks; releases, publishing), then `cloudflarePages({ modules })` from `@curlytail/server/cloudflare`                                                                                                                                                                                                                                                                                                                                |
| `oidc/`                 | `npm run dev:oidc`: the stories loop signing in through a stand-in OIDC provider in Docker (`oidc/README.md`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `public/_routes.json`   | Which paths Pages sends the server: `/api/*` and `/published/*`; every other is a static file                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

## Running it

```bash
npm run dev          # the page and the server, on 5197: /api/ and /published/ answered from files in server/data/
npm run cloudflare   # the page and the Function, as Pages runs them (wrangler pages dev, with a local R2), on 8788
npm test             # its modules, and the deploy's refusals and settings (the server's own are the package's)
npm run test:loop    # the whole loop in Chromium: the stories feed's and this dev server on free ports, a widget edited, published and drawn by the feed (test/loop/)
```

Each library is edited with its own app, the one it names in **Settings → Apps**: the address of the folder holding
the app's `app.json` (the stories app's is `<its address>/curlytail`). The studio and the app run apart, as they're
deployed. So the whole loop is two dev servers, from the repo's root:

```bash
vp run --filter studio-app --filter stories-feed --parallel --log labeled dev
```

then, in the studio at `http://localhost:5197`, **New library**, and on the page that says it names no app, its
address: `http://localhost:5320/curlytail`, the stories feed's dev install (a built feed's is
`http://localhost:5321/curlytail`, after `npm run build && npm run preview` in the feed). The library opens with that
app's kit and samples (**Apply template** starts it with the app's widgets), and the page reloads onto each new build
of it. Called `stories`, published and made live, it's what the feed draws, read from this studio, which the feed's
install names. Start the studio with `CURLYTAIL_APP=http://localhost:5320/curlytail` and a library naming none offers it in a
click. A library naming none is edited with the app built in, when the studio's built with one: `VITE_APP_ADDRESS`,
which `npm run dev` leaves empty, and the deploy sets to the live stories app's install
(`https://curlytail-app.pages.dev/curlytail`).

`npm run dev` answers the AI too, on your own login: sign in to Claude Code yourself (`claude`, then `/login`) and the
editor's Ask AI and Match a website work, with nothing to configure. `POST /api/ai/build` builds a whole library here
with no page open (`{ prompt, library, app?, feed | feeds | samples, publish?, live? }`), and `/api/ai/build/status`
says how it's going.

`npm run dev` is the whole studio on one address: the server runs inside Vite's dev server, over files in
`server/data/`, or the folder `STUDIO_DATA` names (git ignores it; delete it to start again): its libraries, what each keeps while it's edited, and
what's published. Addressed as `localhost` or `127.0.0.1`, the API needs no login, as the machine is yours; from any
other host it's refused (a 403). Deployed, nothing of this runs: the Function lets in only its provider's tokens.

`npm run cloudflare` lets in what's addressed to this machine, as `npm run dev` does (Pages never hands a deployed
Function such a request), and nothing addressed to any other host without a token from its provider.
Its R2 is kept in `.wrangler/`, which git ignores.

## Its page and its server apart

The page needs nothing of its host but its files: built with `VITE_STUDIO_API`, its server's address, any static host
serves it (one that answers an address it hasn't a file for with `index.html`, for the studio's router), and the
server runs at that address on its own (`cloudflareWorker` or `serveStudio` with no pages, `@curlytail/server`),
answering the page's address with CORS when it's in the server's `STUDIO_ORIGINS`. Unset, the page asks its own
address, as Pages serves both here.

## Signing in

Built with a provider, the studio signs a person in before it reads anything (`signIn`, `@curlytail/studio`), and its
server lets in only that provider's tokens (`oidcFromEnv()`, `@curlytail/server`), so the provider is any that speaks
OIDC, swapped by settings alone. The page's, each read as it's built:

| Setting                        | What it is                                                                                                                |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `VITE_OIDC_ISSUER`             | The provider's issuer, whose `/.well-known/openid-configuration` says the rest                                            |
| `VITE_OIDC_CLIENT_ID`          | The studio's client at the provider: a single-page app, its redirect and sign-out addresses the studio's own              |
| `VITE_OIDC_AUDIENCE`           | The API the token is asked for, the one the server checks                                                                 |
| `VITE_OIDC_AUDIENCE_PARAMETER` | Optional: what the provider calls that parameter, when it isn't RFC 8707's `resource`                                     |
| `VITE_OIDC_SCOPE`              | Optional: the scopes asked for, `openid email profile offline_access` unless set (`offline_access` for the refresh token) |

The server's are its own settings (`OIDC_ISSUER`, `OIDC_AUDIENCE` or `OIDC_CLIENT_ID`, and who's allowed: the
server's README). With neither, as `npm run dev` here, nobody's signed in and the API answers what's addressed to this
machine. `npm run dev:oidc`, from the repo's root, runs the whole loop signed in, with a provider in Docker
(`oidc/README.md`).

## Deploying it

From the repo's root, `vp run deploy studio` (`buildtools/deploy/`, whose README lists its parts): it stops and names any
setting it's missing, makes the R2 bucket and the Pages project (`curlytail`) when they're missing, sets the project's
bucket and its server's sign-in settings (each `OIDC_*` below that's set; one that isn't is taken off), builds (with
`VITE_APP_ADDRESS`, the stories app's install, for a library naming no app, and the provider the page signs in with)
and deploys with `wrangler pages deploy`, as the static sites are, then checks from outside: `/api/health` answers 401
asking for a bearer token and `/published/` doesn't; with the deploy's own client of the provider, `/api/health`
answers, and a `deploy-check.json` published as it reads back from `/published/` with no login. Run again, it updates
what's there. With no `OIDC_ISSUER`, the studio lets nobody in but what it publishes.

| Needs                                                  | What it is                                                                                                                                       |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `CLOUDFLARE_API_TOKEN`                                 | A token with the permissions below (dashboard → My Profile → API Tokens)                                                                         |
| `CLOUDFLARE_ACCOUNT_ID`                                | On the dashboard's home page                                                                                                                     |
| `OIDC_ISSUER`, `OIDC_AUDIENCE`                         | The provider people sign in with, and the API its tokens are asked for (`OIDC_CLIENT_ID` instead, for a provider whose tokens carry no audience) |
| `OIDC_STUDIO_CLIENT_ID`                                | The page's client at the provider: a single-page app, its redirect and sign-out addresses the studio's and its previews'                         |
| `OIDC_ALLOW_EMAILS`, `_DOMAINS`, `_GROUPS`, `_CLIENTS` | Optional: who of the provider's may in, each a list separated by commas; with none, anyone it signs in                                           |
| `CURLYTAIL_CLIENT_ID`, `CURLYTAIL_CLIENT_SECRET`       | Optional: the deploy's own client of the provider (client credentials), for its publishing check; allow it with `OIDC_ALLOW_CLIENTS`             |

The token, on your account: **Workers R2 Storage** Edit and **Cloudflare Pages** Edit. The account needs R2 turned on,
once, in the dashboard.

A studio sharing its bucket with others keeps to its own folder of it, `studios/<STUDIO_FOLDER>/`, when the Pages project
sets `STUDIO_FOLDER`.

A preview is a Pages preview deployment, at its branch's own address (`feat-dark-mode.curlytail.pages.dev`), in
Pages' preview environment: bound to its own bucket (`curlytail-studio-previews`) and, in it, a folder named for that
address (`studios/feat-dark-mode/`), so no preview can reach the live studio's files. Each signs in with the same provider, so
its client takes every preview's address (`*.curlytail.pages.dev`) as a redirect. `vp run deploy studio --branch feat/dark-mode` deploys the branch's, as GitHub does,
and `vp run deploy prune studio --branch feat/dark-mode` deletes it: first what it published, its folder in the previews
bucket (named by the alias Pages gave its previews, read before they go), then the previews, saying how many of each.
It never reaches the live studio's bucket, and refuses a folder that's empty or named `main`. It needs nothing more
than the deploy's token: **Workers R2 Storage** Edit covers the bucket's files.

From GitHub, **Deploy studio** (`.github/workflows/deploy-studio.yml`) runs the same command, in the `studio`
environment (so a deploy can wait for someone's approval):

- `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and the deploy's client's `CURLYTAIL_CLIENT_ID` and
  `CURLYTAIL_CLIENT_SECRET` if you made one, as repository secrets (Settings → Secrets and variables → Actions); the
  `OIDC_*` settings above as variables;
- run it by hand from the Actions tab, naming a branch for its preview or not, or set the repository variable `DEPLOY_STUDIO` to
  `true` and every green push to `main` deploys the live one;
- set the repository variable `DEPLOY_PREVIEWS` to `true` and every green push to another branch deploys that
  branch's preview (Branch), and deleting the branch takes it down (**Prune previews**,
  `.github/workflows/prune-previews.yml`, which you can also run by hand, naming the branch).
