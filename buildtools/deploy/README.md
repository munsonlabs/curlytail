# Deploying

The studio (`apps/studio`) on Cloudflare, signing people in with any OIDC provider, and the static sites on Cloudflare Pages, from a
person's own shell or a workflow: one command, `vp run deploy`, which says how it's used when run alone. What's deployed
comes from the command; every setting and secret from the environment, never a flag.
[`apps/studio/README.md`](../../apps/studio/README.md) lists the settings and what the account needs.

| Command                                 | What it does                                                                                                                   |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `vp run deploy studio`                  | Makes the bucket and Pages project, sets its sign-in settings, deploys to Pages, then checks from outside that the lock holds. |
| `vp run deploy studio --branch feat/x`  | The same for that branch's preview studio, beside the live one.                                                                |
| `vp run deploy sites [site]`            | Builds each static site in `sites.ts`, or the one named, and deploys it to Pages as this branch (`--branch` for another).      |
| `vp run deploy prune --branch feat/x`   | Deletes what the branch's preview studio published, then its previews of the studio and of every site. Never what's live.      |
| `vp run deploy prune studio` or `sites` | Only the one.                                                                                                                  |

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

The studio deploys to Pages as the sites do, and shares their Pages code (`cloudflare/pages.ts`); it adds its bucket
and the project's settings, its server's sign-in among them. A preview studio is a Pages preview, at its branch's address, in the
previews bucket (a folder each, named for that address), never the live one's; each signs in with the same provider. The
Branch workflow deploys each branch's, and Prune previews deletes it when the branch is deleted: first what it
published, its folder in the previews bucket (`studios/<folder>/`, the first part of the alias Pages gave its previews,
read from them before they go, as the server's `previewFolder` reads its address), then the previews, saying how many
of each. It takes only the previews bucket, never the live one, refuses a folder that's empty or named `main`, and
needs nothing more than the deploy's token (its **Workers R2 Storage** Edit covers the bucket's files).

In `cloudflare/`:

| File        | What's in it                                                                                                                                                                                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `index.ts`  | The provider: its settings, and what each command runs.                                                                                                                                                                                                                        |
| `studio.ts` | Deploying the studio to Pages, its bucket and settings, checked from outside; and pruning a preview.                                                                                                                                                                           |
| `pages.ts`  | Pages for the studio and the sites: a project, its settings, deploying, a branch's previews; and the sites.                                                                                                                                                                    |
| `which.ts`  | Which studio a command is for: its project, environment and bucket, the project's settings (its server's `OIDC_*`), and what its page is built with (`VITE_APP_ADDRESS`, the `app` site's install, for a library naming no app; `VITE_OIDC_*`, the provider it signs in with). |
| `api.ts`    | Cloudflare's API for one account, and the bucket.                                                                                                                                                                                                                              |
| `r2.ts`     | The previews bucket's files, through R2's API: the folder a preview published to, from its alias, and deleting it (untried against a real account, tested with the API in memory).                                                                                             |
| `checks.ts` | The checks from outside: the studio's up, the API asks for a bearer token, the deploy's own client (`serverHeaders()`) gets in and publishes.                                                                                                                                  |

`sites.ts` lists the static sites: pegboard's playground, and `app`, the stories example's feed
(`examples/stories/apps/feed`) at `curlytail-app.pages.dev`, its kit installed beside it at `/curlytail/` for a studio
to load. Each names its package's folder, the command that builds it, what that writes, and its project on the host (on
Pages, its address, `<project>.pages.dev`); `env`, set for its build (the app's `STUDIO`, the live studio, which its
install's `app.json` names, so the feed and its story page read what's live there); and `checks`, paths beside its first page that must answer once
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
