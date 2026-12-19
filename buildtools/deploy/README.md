# Deploying

The studio's API (`apps/api`) on Cloudflare Workers, the studio (`apps/studio`) on Cloudflare Pages signing people in with any OIDC provider, and the static sites on Cloudflare Pages, from a
person's own shell or a workflow: one command, `vp run deploy`, which says how it's used when run alone. What's deployed
comes from the command; every setting and secret from the environment, never a flag.
[`apps/studio/README.md`](../../apps/studio/README.md) lists the settings and what the account needs.

| Command                                        | What it does                                                                                                                |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `vp run deploy api`                            | Makes the bucket, deploys the API as a Worker answering the studio's address, then checks from outside that the lock holds. |
| `vp run deploy api --branch feat/x`            | The same for that branch's preview API, a Worker of its own on the previews bucket.                                         |
| `vp run deploy studio`                         | Makes the Pages project, builds the studio's page calling the API, deploys it to Pages, and checks it answers.              |
| `vp run deploy studio --branch feat/x`         | The same for that branch's preview studio, calling that branch's API.                                                       |
| `vp run deploy sites [site]`                   | Builds each static site in `sites.ts`, or the one named, and deploys it to Pages as this branch (`--branch` for another).   |
| `vp run deploy prune --branch feat/x`          | Deletes what the branch's API published, then its Worker, its previews of the studio and of every site. Never what's live.  |
| `vp run deploy prune api`, `studio` or `sites` | Only the one.                                                                                                               |

The command knows nothing of where it deploys: that's the provider, a folder exporting what `cli.ts`'s `Provider`
names (its settings, and deploying and pruning the studio and the sites). `--provider aws` (or `DEPLOY_PROVIDER=aws`)
chooses one; Cloudflare, the one in use, when neither says. Another is a folder beside them, listed in `cli.ts`'s
`PROVIDERS`, and the command, `sites.ts` and the workflows stay as they are. Each is loaded only when it's chosen, so
Cloudflare's, which needs nothing installed, still runs on a bare Node in Prune previews.

| File          | What's in it                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------------ |
| `cli.ts`      | The command: reads what follows `vp run deploy`, says how it's used, and the `Provider` it runs. |
| `sites.ts`    | The static sites, for any provider.                                                              |
| `cloudflare/` | The Cloudflare provider, the one in use.                                                         |
| `aws/`        | The AWS provider: the sites to S3; the studio not yet, its commands saying why.                  |

The API deploys first, as a Worker (`cloudflare/workers.ts`, `wrangler deploy` in `apps/api`), told the studio's
address for CORS; the studio then deploys to Pages as the sites do, sharing their Pages code (`cloudflare/pages.ts`),
its `studio.json` the committed one (checked against the API's settings first, and refused with no provider filled in),
a preview's naming its own API. A branch's preview is a pair: a Worker of its own on the previews bucket
(`curlytail-api-<branch>`, in a folder of the bucket named as Pages names the branch's alias, `studios/<alias>/`), and
the studio's Pages preview at that alias, calling it. The Branch workflow deploys each branch's, and Prune previews
deletes it when the branch is deleted: first what its API published, then its Worker, then the studio's previews,
saying how many of each. It takes only the previews bucket, never the live one, refuses a folder that's empty or named
`main`, and needs nothing more than the deploy's token.

In `cloudflare/`:

| File            | What's in it                                                                                                                                                                                                                            |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.ts`      | The provider: its settings, and what each command runs.                                                                                                                                                                                 |
| `apiApp.ts`     | Deploying the API (`apps/api`) as a Worker, its bucket and settings, checked from outside; and pruning a branch's, what it published first.                                                                                             |
| `studio.ts`     | Deploying the studio's page to Pages, built with its API's address, and checking it answers; and pruning a branch's previews.                                                                                                           |
| `pages.ts`      | Pages for the studio and the sites: a project, its settings, deploying, a branch's previews; and the sites.                                                                                                                             |
| `which.ts`      | Which studio and API a command is for: the project, the Worker (a branch's named for it), the bucket and a preview's folder, the API's settings (its studio's address, `OIDC_*`), and what the page is built with (`VITE_APP_ADDRESS`). |
| `studioJson.ts` | The live studio's committed `studio.json`: checked against the API's `OIDC_*` and the live API's address, refused with no provider filled in, and written into the build, a preview's naming its own API.                               |
| `workers.ts`    | Workers for the API: its address (`<worker>.<subdomain>.workers.dev`, the live one `API_ADDRESS` when it's set), the API a branch's sites name, deploying it with `wrangler deploy`, deleting a branch's.                               |
| `api.ts`        | Cloudflare's API for one account, and the bucket.                                                                                                                                                                                       |
| `r2.ts`         | The previews bucket's files, through R2's API: the folder a preview published to, from its alias, and deleting it (untried against a real account, tested with the API in memory).                                                      |
| `checks.ts`     | The checks from outside: the studio's up, the API asks for a bearer token, the deploy's own client (`serverHeaders()`) gets in and publishes.                                                                                           |

`sites.ts` lists the static sites: pegboard's playground, and `app`, the stories example's feed
(`examples/stories/apps/feed`) at `curlytail-app.pages.dev`, its kit installed beside it at `/curlytail/` for a studio
to load. Each names its package's folder, the command that builds it, what that writes, and its project on the host (on
Pages, its address, `<project>.pages.dev`); `env`, set for its build (the app's `STUDIO`, `LIVE_API`, the API's address as the provider deployed it, which its
install's `app.json` names, so the feed and its story page read what's live there: for `main`, the live API,
`API_ADDRESS` else its workers.dev address; for a branch, its own API when studio previews are on, `DEPLOY_PREVIEWS`
`true`, so a branch's preview is its studio, API and sites together on its own data, else the live one. The Branch
workflow deploys a branch's sites after its studio and API, so that API is there first); and `checks`, paths beside its first page that must answer once
it's deployed (the app's `curlytail/app.json` and its studio entry). `buildSite` builds one, for either provider. A new
one is one entry there, and the command and workflows deploy and prune it from then on; `vp run deploy sites <name>`
picks one.

In `aws/`, untried against a real account but tested here with a bucket in memory:

| File       | What's in it                                                                                                                                                                                                                                                 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `index.ts` | The provider: its settings (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`), the sites, and the studio not yet: on AWS it runs as any Node host does, with `serveStudio` (`@curlytail/server/node`) over S3, which this provider doesn't deploy. |
| `sites.ts` | Each site to its own bucket (its `project`): `main` at the top level, a branch under `previews/<branch>/`; pruning a branch's.                                                                                                                               |
| `s3.ts`    | S3 for one account (signed with aws4fetch): whether a bucket answers, uploading a folder, listing and deleting what's under a prefix.                                                                                                                        |

A site's bucket is made, and served (as a website, or through CloudFront), by a person: the deploy stops when it isn't
there. A preview's pages find their files only when the site is built with relative paths.
