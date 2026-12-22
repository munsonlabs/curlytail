# Deploying

This deploys Curlytail's own studio and sites, as one command, `vp run deploy`, from a person's shell or a workflow:

- the studio's API (`apps/api`) on Cloudflare Workers, and the studio (`apps/studio`) on Cloudflare Pages, signing
  people in with any OIDC provider;
- the static sites on Cloudflare Pages.

What's deployed comes from the command, which says how it's used when run alone. Every setting and secret comes from
the environment, never a flag. [`apps/studio/README.md`](../../apps/studio/README.md) lists the settings and what the
account needs. A studio of your own is in the docs:
[Deploying a studio](https://curlytail-docs.pages.dev/guide/guides/deploying-a-studio).

| Command                                        | What it does                                                                          |
| ---------------------------------------------- | ------------------------------------------------------------------------------------- |
| `vp run deploy api`                            | Deploys the API as a Worker answering the studio's address, then checks it's locked.  |
| `vp run deploy api --branch feat/x`            | The same for that branch's preview API, a Worker of its own on the previews bucket.   |
| `vp run deploy studio`                         | Builds the studio's page calling the API, deploys it to Pages, and checks it answers. |
| `vp run deploy studio --branch feat/x`         | The same for that branch's preview studio, calling that branch's API.                 |
| `vp run deploy sites [site]`                   | Builds and deploys each static site in `sites.ts`, or the one named.                  |
| `vp run deploy prune --branch feat/x`          | Deletes everything a branch deployed. Never what's live.                              |
| `vp run deploy prune api`, `studio` or `sites` | Only the one.                                                                         |

- **`api`** makes the bucket first, and checks from outside that the lock holds.
- **`studio`** makes the Pages project first.
- **`sites`** deploys as this branch, or another with `--branch`.
- **`prune`** deletes what the branch's API published, then its Worker, then its previews of the studio and of every
  site.

Where it deploys is `cloudflare/`: deploying and pruning the API, the studio and the sites, which `cli.ts` runs and
whose settings its help lists. It needs nothing installed, so it runs on a bare Node in Prune previews. Another host
would be a folder beside it, its functions imported by `cli.ts` in their place.

| File          | What's in it                                                                      |
| ------------- | --------------------------------------------------------------------------------- |
| `cli.ts`      | The command: reads what follows `vp run deploy`, says how it's used, and runs it. |
| `sites.ts`    | The static sites, for any provider.                                               |
| `cloudflare/` | The API as a Worker, the studio and the sites on Pages.                           |

The API deploys first, as a Worker (`cloudflare/workers.ts`, `wrangler deploy` in `apps/api`), told the studio's
address for CORS. The studio then deploys to Pages as the sites do, sharing their Pages code (`cloudflare/pages.ts`).
Its `studio.json` is the committed one. That's checked against the API's settings first, and refused with no provider
filled in. A preview's names its own API.

A branch's preview is a pair:

- a Worker of its own on the previews bucket (`curlytail-api-<branch>`), in a folder of the bucket named as Pages names
  the branch's alias (`studios/<alias>/`);
- the studio's Pages preview at that alias, calling it.

The Branch workflow deploys each branch's. Prune previews deletes it when the branch is deleted: first what its API
published, then its Worker, then the studio's previews, saying how many of each. It takes only the previews bucket,
never the live one. It refuses a folder that's empty or named `main`, and needs nothing more than the deploy's token.

In `cloudflare/`:

| File            | What's in it                                                                                  |
| --------------- | --------------------------------------------------------------------------------------------- |
| `apiApp.ts`     | Deploying the API (`apps/api`) as a Worker, and pruning a branch's.                           |
| `studio.ts`     | Deploying the studio's page to Pages, and pruning a branch's previews.                        |
| `pages.ts`      | Pages for the studio and the sites: a project, deploying, a branch's previews; and the sites. |
| `which.ts`      | Which studio and API a command is for, and what each is deployed with.                        |
| `studioJson.ts` | The live studio's committed `studio.json`: checked, and written into the build.               |
| `workers.ts`    | Workers for the API: its address, deploying it with `wrangler deploy`, deleting a branch's.   |
| `api.ts`        | Cloudflare's API for one account, its login read from the environment, and the bucket.        |
| `r2.ts`         | The previews bucket's files, through R2's API.                                                |
| `checks.ts`     | The checks from outside, once something's deployed.                                           |

**`apiApp.ts`** deploys the Worker with its bucket and settings, and checks it from outside. Pruning a branch's deletes
what it published first.

**`studio.ts`** builds the page with its API's address, and checks it answers.

**`which.ts`** names the Pages project, and the Worker (a branch's named for it). It names the bucket and a preview's
folder, the API's settings (its studio's address, `OIDC_*`), and what the page is built with (`VITE_APP_ADDRESS`).

**`studioJson.ts`** checks the file against the API's `OIDC_*` and the live API's address. It refuses one with no
provider filled in. A preview's names its own API.

**`workers.ts`.** The API's address is `<worker>.<subdomain>.workers.dev`, or for the live one `API_ADDRESS` when it's
set. It also gives the API a branch's sites name.

**`r2.ts`** finds the folder a preview published to, from its alias, and deletes it. It's untried against a real
account; it's tested with the API in memory.

**`checks.ts`** checks that the studio's up, that the API asks for a bearer token, and that the deploy's own client
(`serverHeaders()`) gets in and publishes.

`sites.ts` lists the static sites:

| Site       | What it is                                                                                      |
| ---------- | ----------------------------------------------------------------------------------------------- |
| `pegboard` | Pegboard's playground, at `curlytail-pegboard.pages.dev`                                        |
| `app`      | The example's feed (`apps/example/feed`) at `curlytail-app.pages.dev`, its kit at `/curlytail/` |
| `docs`     | The docs site (`apps/docs`), its pages built as static HTML, at `curlytail-docs.pages.dev`      |

Each site names:

- its package's folder, the command that builds it, and what that writes;
- its project on the host (on Pages, its address, `<project>.pages.dev`);
- `env`, set for its build;
- `checks`, paths beside its first page that must answer once it's deployed (the app's `curlytail/app.json`, the docs'
  first section and `llms.txt`).

The docs' `env` has `DOCS_SITE_URL`, its live address, for its canonical links, sitemap and `llms.txt`. A preview names
the live site too. A `docs/` branch previews only the docs: the Branch workflow deploys it no studio and no other site.

From GitHub, Deploy sites runs in the `sites` environment, so a deploy can wait for approval. The live sites, `main`'s,
deploy only from `main`.

The app's `env` sets `STUDIO` to `LIVE_API`, filled in with the API's address as the provider deployed it. Its
install's `app.json` names it, so the feed and its story page read what's live there.

- For `main`, it's the live API: `API_ADDRESS`, else its workers.dev address.
- For a branch, it's the branch's own API when studio previews are on (`DEPLOY_PREVIEWS` is `true`), else the live one.
  So a branch's preview is its studio, API and sites together, on its own data.
- The Branch workflow deploys a branch's sites after its studio and API, so that API is there first.

`buildSite` builds one site, asking where the API is only for a site whose `env` names `SITES_API`. A new site is one
entry in `SITES`, and the command and workflows deploy and prune it from then on. Its Pages project is made by its
first deploy. `vp run deploy sites <name>` picks one.
