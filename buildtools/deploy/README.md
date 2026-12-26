# Deploying

`vp run deploy` deploys Curlytail's own studio (its API on Workers, its page on Pages) and the static sites on Pages,
from a person's shell or a workflow. A studio of your own:
[Deploying a studio](https://curlytail-docs.pages.dev/guide/guides/deploying-a-studio).

A deploy is for the branch checked out, or the one `--branch` names: `main` is what's live, any other branch its
preview. `prune` always names its branch, and never takes `main`.

| Command                                        | What it does                                                                        |
| ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| `vp run deploy api`                            | Deploys the branch's API as a Worker answering its studio, then checks it's locked. |
| `vp run deploy api --branch feat/x`            | The same for that branch's preview API, a Worker of its own on the previews bucket. |
| `vp run deploy studio`                         | Builds the branch's studio calling its API, deploys it to Pages, and checks it.     |
| `vp run deploy studio --branch feat/x`         | The same for that branch's preview studio, calling that branch's API.               |
| `vp run deploy sites [site]`                   | Builds and deploys each static site in `sites.ts`, or the one named.                |
| `vp run deploy addresses --branch feat/x`      | Prints where that branch's API, studio and app answer, and its data folder.         |
| `vp run deploy prune --branch feat/x`          | Deletes everything a branch deployed. Never what's live.                            |
| `vp run deploy prune api`, `studio` or `sites` | Only the one.                                                                       |

| File            | What's in it                                                                      |
| --------------- | --------------------------------------------------------------------------------- |
| `cli.ts`        | The command: reads what follows `vp run deploy`, says how it's used, and runs it. |
| `sites.ts`      | The static sites, for any provider.                                               |
| `studioJson.ts` | The studio's `studio.json`, from the API's sign-in settings, for any provider.    |
| `cloudflare/`   | The API as a Worker, the studio and the sites on Pages.                           |

In `cloudflare/`:

| File           | What's in it                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------------ |
| `api.ts`       | Deploying the API (`apps/api`) as a Worker, and pruning a branch's.                              |
| `studio.ts`    | Deploying the studio's page to Pages, and pruning a branch's previews.                           |
| `sites.ts`     | Deploying the static sites to Pages, checking each answers, and pruning a branch's previews.     |
| `pages.ts`     | Pages for the studio and the sites: a project, deploying, a branch's previews.                   |
| `which.ts`     | Which studio and API a command is for, and where each answers, from the environment.             |
| `addresses.ts` | Where the live API, studio and example app answer, and a branch's preview of each, as constants. |
| `workers.ts`   | Workers for the API: its address, deploying it, its secrets, deleting a branch's.                |
| `client.ts`    | Cloudflare's API for one account, its login read from the environment, and the bucket.           |
| `r2.ts`        | The previews bucket's files, through R2's API.                                                   |
| `checks.ts`    | The checks from outside, once something's deployed.                                              |

## Changing it

- Every setting and secret comes from the environment, never a flag. [`apps/studio`](../../apps/studio/README.md)
  lists them and what the account needs.
- Each command names every permission its calls need when the token isn't set (`PERMISSION` in `client.ts`). A new
  call to Cloudflare adds its permission to each command that makes it.
- `cloudflare/` needs nothing installed, so it runs on a bare Node in Prune previews. Another host would be a folder
  beside it, its functions imported by `cli.ts` in their place.
- A secret of the API's (`ANTHROPIC_API_KEY`) goes to `wrangler secret put` on its input, never a `--var`, which the
  log and the dashboard show. A Worker keeps its secrets from one deploy to the next, so with none set it's deleted.
- The key is never in a build's environment: the API's builds run without it, and Deploy studio unsets it before the
  studio's page is built.
- Every address is a constant in `cloudflare/addresses.ts`, none of it secret, never asked of Cloudflare: main's, and a
  branch's preview's with `{branch}` filled in as Pages names its alias (`deployAddresses`).
- The API is told the studio's address for CORS. The studio's `studio.json` is written by `studioJson.ts`
  from the same settings, so the two never differ, and refused with no provider and client.
- A branch's preview is a pair: a Worker of its own (`curlytail-api-<branch>`) on the previews bucket, in a folder named
  as Pages names the branch's alias (`studios/<alias>/`), and the studio's Pages preview at that alias, calling it.
- Pruning deletes what the branch's API published, then its Worker, then its previews. It takes only the previews
  bucket, and refuses a folder that's empty or named `main`.
- `r2.ts` is untried against a real account; it's tested with the API in memory.

`sites.ts` lists the static sites:

| Site       | What it is                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------- |
| `pegboard` | Pegboard's playground, at `curlytail-pegboard.pages.dev`                                    |
| `app`      | The example app (`apps/example/app`) at `curlytail-app.pages.dev`, its kit at `/curlytail/` |
| `docs`     | The docs site (`apps/docs`), its pages built as static HTML, at `curlytail-docs.pages.dev`  |

What each site names, its build, project, `env` and `checks` among them, is said on `Site` in `sites.ts`.

The docs' `env` has `DOCS_SITE_URL`, its live address, for its canonical links, sitemap and `llms.txt`. A preview names
the live site too. A `docs/` branch previews only the docs: the Branch workflow deploys it no studio and no other site.

From GitHub, Deploy sites runs in the `sites` environment, so a deploy can wait for approval. The live sites, `main`'s,
deploy only from `main`.

The app's `env` sets `STUDIO` to `SITES_API`, filled in with the address of the API this deploy's sites call. Its
install's `app.json` names it, so the app and its story page read what's live there.

- For `main`, it's the live API.
- For a branch, it's the branch's own API when studio previews are on (`DEPLOY_PREVIEWS` is `true`), else the live one.
  So a branch's preview is its studio, API and sites together, on its own data.
- The Branch workflow deploys a branch's sites after its studio and API, so that API is there first.

`buildSite` builds one site, asking where the API is only for a site whose `env` names `SITES_API`. A new site is one
entry in `SITES`, and the command and workflows deploy and prune it from then on. Its Pages project is made by its
first deploy. `vp run deploy sites <name>` picks one.
