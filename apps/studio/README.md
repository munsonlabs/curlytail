# apps/studio

The studio as it's deployed: its page (`index.html`, `src/`), built to static files, and its server,
[`@curlytail/server`](../../packages/server), which answers only `/api/*` and `/published/*`, locked to its editors,
with `/published/` left open for apps to read what's published. Today it runs on Cloudflare Pages, at
`curlytail.pages.dev`: the page as the static files Pages serves, the server a Function over an R2 bucket, all behind
Cloudflare Access. It's small on purpose, and goes the whole way already: the page publishes a library, and anyone can
read it back from `/published/`, as an app will. It's deployed from the start, and the tickets grow each part into the
whole studio, `@curlytail/studio` with its modules, and the whole server.

This app is the page and the glue: the server is the package's, and the page only ever asks its API, so the page moves
to any static host as it is, and the server to any host the package runs on.

| File                    | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`, `src/`    | The studio's page, in Vue, drawn with `@curlytail/pegboard` as its playground is (`StudioFrame.vue`): three pills on top, Curlytail's mark (`StudioMark.vue`) and name, the widget, Undo and Redo in one, each panel's button next, and in the last (`StudioConnection.vue`) a button named for the app that opens its address in a popover (as **Open an app** does on the empty page), whether its server and storage answer, the theme and **Publish**; the preview between docks, the data at the start, the props, problems and JSON at the end, moved, floated or closed and kept; a sheet on a phone. It shows the app it edits, loaded from the address typed in that popover (`src/install/`): the app's `app.json`, then its kit's studio entry, run with the studio's own Vue and Curlytail, the address remembered. It starts from the widgets published for the app at `/published/<app id>/`, else the entry's own, and edits them as a tiny editor (`AppEditor.vue`, over `@curlytail/editor`'s `createStudio`, every edit through `apply`): the preview draws the data (one of the entry's samples, or typed as JSON in jsonpad's `JsonEditor`, loaded with the editor, its colours pegboard's through `src/studio.css`) with the widget its match picks, saying which and in which variant, **Narrow** and **Light** or **Dark**; a click in it picks the block of its `data-node-id`, opening the widget it's in, and runs no action; the picked block's props a field each, the open widget as JSON applied as it's typed, Undo and Redo, its problems listed as it's edited (`src/problemPlace.ts` saying where; the preview draws each widget as it last was without errors, `src/drawable.ts`); and **Publish**: its widgets as `createPublication` writes them, a file each named by its hash and `index.json` last, under `/published/<app id>/`, where the app reads them; what it asks the server is `src/server.ts` |
| `vite.config.ts`        | The dev server, with the server in it (`curlytailServer` from `@curlytail/server/node`, loaded by the dev server from source, as the server imports the sdk and a config's own imports read only what's built), keeping what's published in `server/data/`, which git ignores                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `functions/[[path]].ts` | Where Pages looks for the server: `cloudflarePages()` from `@curlytail/server/cloudflare`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `public/_routes.json`   | Which paths Pages sends the server: `/api/*` and `/published/*`; every other is a static file                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

## Running it

```bash
npm run dev          # the page and the server, on 5197: /api/ and /published/ answered from files in server/data/
npm run cloudflare   # the page and the Function, as Pages runs them (wrangler pages dev, with a local R2), on 8788
npm test             # the page, with a made-up app (test/fixtures/), and the deploy's refusals and Access lock (the server's own are the package's)
```

The studio edits an app's widgets with the app's own kit, so it opens an app first: type the address its build installed
it at, the folder holding its `app.json` (the stories app's is `<its address>/curlytail`), and **Load**. In `npm run dev`
it opens the stories feed's dev install, `http://localhost:5320/curlytail`, while none is remembered (`VITE_APP_ADDRESS`
names another), so the whole loop is one command from the repo's root:

```bash
vp run --filter studio-app --filter stories-feed --parallel --log labeled dev
```

A built feed is `http://localhost:5321/curlytail` (`npm run build && npm run preview` in the feed); an address typed is
remembered. Deployed, the studio is built with `VITE_APP_ADDRESS`, the live
stories app's install (`https://curlytail-app.pages.dev/curlytail`), which it opens while none is remembered.

`npm run dev` is the whole studio on one address: the server runs inside Vite's dev server, over files in
`server/data/` (git ignores it; delete it to start again). Publish writes there, and the studio starts from what's
published there. Addressed as `localhost` or `127.0.0.1`, the API needs no login, as the machine is yours; from any
other host it's refused (a 403). Deployed, nothing of this runs: Access guards the Function.

Locally there's no Access in front, so `npm run cloudflare` lets in what's addressed to this machine, as `npm run dev`
does (Pages never hands a deployed Function such a request), and nothing addressed to any other host without Access.
Its R2 is kept in `.wrangler/`, which git ignores.

## Deploying it

From the repo's root, `vp run deploy studio` (`buildtools/deploy/`, whose README lists its parts): it stops and names any
setting it's missing, finds the Zero Trust team, makes the R2 bucket and the Pages project (`curlytail`) when they're
missing, locks the address with Access before anything is deployed to it (the editors' emails, the service token if
there is one, `/published/*` let through), sets the project's bucket and what the server checks Access's token
against, builds (with `VITE_APP_ADDRESS`, the stories app's install) and deploys with `wrangler pages deploy`, as the static sites are, then checks from outside: `/api/health` sends you to Access's
login and `/published/` doesn't; with the service token, `/api/health` answers, and a `deploy-check.json` published
with it reads back from `/published/` with no login. Run again, it updates what's there.

| Needs                                            | What it is                                                                                                                           |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `CLOUDFLARE_API_TOKEN`                           | A token with the permissions below (dashboard → My Profile → API Tokens)                                                             |
| `CLOUDFLARE_ACCOUNT_ID`                          | On the dashboard's home page                                                                                                         |
| `ACCESS_EMAIL`                                   | Who may sign in, comma-separated                                                                                                     |
| `CF_ACCESS_CLIENT_ID`, `CF_ACCESS_CLIENT_SECRET` | Optional: an Access service token (Zero Trust → Access → Service Auth), for scripts and pipelines, and the deploy's publishing check |

The token, on your account: **Access: Apps and Policies** Edit, **Access: Organizations, Identity Providers, and
Groups** Read, **Access: Service Tokens** Read, **Workers R2 Storage** Edit, and **Cloudflare Pages** Edit. The
account needs, once each in the dashboard: R2 turned on, and a Zero Trust team on the Free plan.

A studio sharing its bucket with others keeps to its own folder of it, `studios/<STUDIO_FOLDER>/`, when the Pages project
sets `STUDIO_FOLDER`.

A preview is a Pages preview deployment, at its branch's own address (`feat-dark-mode.curlytail.pages.dev`), in
Pages' preview environment: bound to its own bucket (`curlytail-studio-previews`) and, in it, a folder named for that
address (`studios/feat-dark-mode/`), so no preview can reach the live studio's files. One Access lock covers every
preview (`*.curlytail.pages.dev`). `vp run deploy studio --branch feat/dark-mode` deploys the branch's, as GitHub does,
and `vp run deploy prune studio --branch feat/dark-mode` deletes it: first what it published, its folder in the previews
bucket (named by the alias Pages gave its previews, read before they go), then the previews, saying how many of each.
It never reaches the live studio's bucket, and refuses a folder that's empty or named `main`. It needs nothing more
than the deploy's token: **Workers R2 Storage** Edit covers the bucket's files.

From GitHub, **Deploy studio** (`.github/workflows/deploy-studio.yml`) runs the same command, in the `studio`
environment (so a deploy can wait for someone's approval):

- `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and the service token's two values if you made one, as repository
  secrets (Settings → Secrets and variables → Actions); `ACCESS_EMAIL` as a variable;
- run it by hand from the Actions tab, naming a branch for its preview or not, or set the repository variable `DEPLOY_STUDIO` to
  `true` and every green push to `main` deploys the live one;
- set the repository variable `DEPLOY_PREVIEWS` to `true` and every green push to another branch deploys that
  branch's preview (Branch), and deleting the branch takes it down (**Prune previews**,
  `.github/workflows/prune-previews.yml`, which you can also run by hand, naming the branch).
