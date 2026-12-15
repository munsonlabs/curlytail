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

| File                    | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`, `src/`    | The studio's page, in Vue (`App.vue`): whether its server and storage answer, the sample drawn with the studio's kit (`src/kit.ts`, a `story` source reading the data, and a `topic` source whose action its Follow button runs) as a Card, its photo in the card's media place and its footer's link and Follow button in its footer, a link drawn by a Repeat for each of the story's `related`, its Breaking label shown only `if` the data says so, or the quote widget when the data's `type` is `quote` (`matchDefinition` picks, and the page says which), and its narrow variant, without the photo and summary and with one related story, when the preview's **Narrow** button draws it 260px wide (the page says that too), in the studio's theme (`src/kit.ts`, its own accent, surface and card corners, set as tokens), light, or its night partner while the preview's **Dark** button is pressed, beside the sample's definition and data as JSON, the definition's problems listed as it's edited (`validateDefinition` against the studio's kit, each error or warning at its node and variant, `src/problemPlace.ts` saying where; the preview draws only a definition without errors), and **Publish the library**: its widgets as `createPublication` writes them, a file each named by its hash and `index.json` last, under `/published/sample/`, where a feed reads them; what it asks the server is `src/server.ts` |
| `functions/[[path]].ts` | Where Pages looks for the server: `cloudflarePages()` from `@curlytail/server/cloudflare`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `public/_routes.json`   | Which paths Pages sends the server: `/api/*` and `/published/*`; every other is a static file                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |

## Running it

```bash
npm run dev          # the page alone, on 5197: the API needs the Function
npm run cloudflare   # the page and the Function, as Pages runs them (wrangler pages dev, with a local R2), on 8788
npm test             # the page, and the deploy's refusals and Access lock (the server's own are the package's)
```

Locally there's no Access in front, so `npm run cloudflare` shows the page, as static files, but lets nobody into
the API (a 403): that's the lock working. `/published/` answers as it will for apps. Its R2 is kept in `.wrangler/`, which git ignores.

## Deploying it

From the repo's root, `vp run deploy studio` (`buildtools/deploy/`, whose README lists its parts): it stops and names any
setting it's missing, finds the Zero Trust team, makes the R2 bucket and the Pages project (`curlytail`) when they're
missing, locks the address with Access before anything is deployed to it (the editors' emails, the service token if
there is one, `/published/*` let through), sets the project's bucket and what the server checks Access's token
against, builds and deploys with `wrangler pages deploy`, as the static sites are, then checks from outside: `/api/health` sends you to Access's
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

A preview is a Pages preview deployment, at its branch's own address (`feat-dark-mode.curlytail.pages.dev`), in
Pages' preview environment: bound to its own bucket (`curlytail-studio-previews`) and, in it, a folder named for that
address (`studios/feat-dark-mode/`), so no preview can reach the live studio's files. One Access lock covers every
preview (`*.curlytail.pages.dev`). `vp run deploy studio --branch feat/dark-mode` deploys the branch's, as GitHub does,
and `vp run deploy prune studio --branch feat/dark-mode` deletes it (never the live one; what it published stays in the
previews bucket for you to delete).

From GitHub, **Deploy studio** (`.github/workflows/deploy-studio.yml`) runs the same command, in the `studio`
environment (so a deploy can wait for someone's approval):

- `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and the service token's two values if you made one, as repository
  secrets (Settings → Secrets and variables → Actions); `ACCESS_EMAIL` as a variable;
- run it by hand from the Actions tab, naming a branch for its preview or not, or set the repository variable `DEPLOY_STUDIO` to
  `true` and every green push to `main` deploys the live one;
- set the repository variable `DEPLOY_PREVIEWS` to `true` and every green push to another branch deploys that
  branch's preview (Branch), and deleting the branch takes it down (**Prune previews**,
  `.github/workflows/prune-previews.yml`, which you can also run by hand, naming the branch).
