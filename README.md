<div align="center">

<img src="docs/public/brand/marks/curlytail.svg" height="120" alt="Curlytail">

# Curlytail

Widgets as JSON, the studio that edits them, and the server that publishes them.

[**Documentation**](docs) · [![Build](https://github.com/munsonlabs/curlytail/actions/workflows/ci.yml/badge.svg)](https://github.com/munsonlabs/curlytail/actions/workflows/ci.yml) [![Status](https://img.shields.io/badge/status-being%20built-d98a4e)](https://github.com/orgs/munsonlabs/projects/1)

</div>

---

Widgets as JSON, drawn by an app's own components; a studio that edits them; a server that publishes them. An app
gives Curlytail a kit (its data, its actions, its blocks), and from then on its widgets can change without a release of
the app: they're edited in the studio, published, and loaded by the app as it runs.

## Packages

The foundation every app and studio uses, and the hosts that run a studio.

| Package                                |                                                                                                              | Description                                                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| [`@curlytail/core`](packages/core)     | [![npm](https://img.shields.io/npm/v/@curlytail/core?label=)](https://www.npmjs.com/package/@curlytail/core) | Widgets as data: JSON trees of blocks bound to your composables, drawn by `<Widget>`                            |
| [`@curlytail/sdk`](packages/sdk)       | [![npm](https://img.shields.io/npm/v/@curlytail/sdk?label=)](https://www.npmjs.com/package/@curlytail/sdk)   | Curlytail without a screen: the server's client, checking a kit, the `curlytail` command                        |
| [`@curlytail/editor`](packages/editor) | private                                                                                                      | A tiny editor as a component: the canvas, a block's props, the widget as JSON, its issues, and undo             |
| [`@curlytail/server`](packages/server) | private                                                                                                      | The studio's server: its API and what's published, behind its auth; on Cloudflare Pages first, the rest to come |
| [`@curlytail/studio`](packages/studio) | private                                                                                                      | The whole studio as an app: libraries, settings, and the modules it's given                                     |

## Apps

| App                          | What it is                                                                                                                                                     |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`apps/studio`](apps/studio) | The studio as it's deployed: its page static on Cloudflare Pages, its server a Function, locked; it grows into `@curlytail/studio` with its modules and server |
| [`apps/ai`](apps/ai)         | `@curlytail/ai-cli`, the `curlytail-ai` command: the AI on your own Claude Code login                                                                          |

## Examples

| Example                                | What it is                                                                                                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`examples/stories`](examples/stories) | A kit for news stories (`stories-kit`) and a feed (`stories-feed`) drawing its published library, a widget loaded as needed                                   |
| [`examples/harbour`](examples/harbour) | Curlytail fitted into an app that was there before it: a made-up paper's bridge, kit and front page, its Curlytail style a Vue plugin (`npm run dev:harbour`) |

## Develop

Everything runs through [vite-plus](https://www.npmx.dev/package/vite-plus) and its `vp` command.

```bash
npm install                                     # Node is the version in .node-version
npx vp config --no-agent                        # the git hooks: vp check --fix on what you stage (--no-agent: AGENTS.md is ours)
npx vp exec playwright install chromium webkit  # browsers for the test/browser/ specs

npm run dev                                     # every package's dev task: pegboard's playground, the rest rebuilt as you save
npx vp run verify                               # every check CI runs, and every package's build
```

### Running locally

```bash
vp run --filter studio-app --filter stories-feed --parallel --log labeled dev
```

The whole loop in one command: the stories feed on 5320, its app installed beside it at `/curlytail/` and rebuilt as you
save (`curlytail()`, `@curlytail/builds/vite`), and the studio on 5197, which opens that install and publishes to its
own `server/data/`. Change the kit, reload the studio, and it edits with the kit as it is now. Name a library `stories`,
publish it and make it live, and the feed draws it from there (`examples/stories/README.md`).

`npx vp check` is format, lint and types in one; `npx vp run -r typecheck` checks every package's types, each by its
own `tsconfig` (`vue-tsc` where there are templates), and the build tools'. `npx vp run` lists every task. A package's own `AGENTS.md` covers its layout and how to work on it.

Every package builds and tests the same way: its `vite.config.ts` is a call to `curlytailLibrary` (`packages/vite.lib.ts`)
with its entries, each built to `dist/` as `.mjs` with its types (`.d.mts`), Vue left out. Its tests read every other package from source,
through the `curlytail-source` entries in their `exports` (`packages/vite.source.ts`; an example's own packages through
`sourceAliasesIn`), so nothing is built first.
An app's config (the studio's, the stories feed's) takes its folder, page, `dist/` and the bundler's working folder (which its files' names are hashed from) from `appFolder` (`packages/vite.app.ts`),
from the config's own folder rather than the shell's, as shipkit's base reads them: so it builds the same run from
anywhere, `vp build --config examples/stories/apps/feed/vite.config.ts` from the root as `vp build` in the feed's folder.
`test/**/*.spec.ts` run in happy-dom, and `test/browser/*.spec.ts` in real Chromium and WebKit.

CI (`.github/workflows/ci.yml`) runs on every push and pull request, through Branch, Pull request and Release (`main`),
a newer push to a branch cancelling the run before it, and `npx vp run verify` runs the same steps locally, each cached
on what it reads:

- `vp check`: format, lint and types.
- Every package's tests, the browser specs in Chromium; in WebKit too on `main`.
- The whole loop in Chromium (`apps/studio/test/loop/`): the feed's and the studio's dev servers on free ports, a
  widget of the feed's kit edited in the studio, published through its server, and drawn by the feed.
- `npm run build`, with core's and pegboard's sizes against their budgets; every package's `dist` kept as one artifact.
- `npm run checks` (`buildtools/`: what packages ship, that they name no app, how they link up, written to
  `docs/modules.md`), every package's type check, and `node buildtools/checks/audit.ts` (no high or critical advisory but those
  written down in it).

Pegboard's screenshots aren't among them: their baselines are drawn on one machine, and are checked there, by
`npm run test:shots`.

## Releasing

Changesets drive it: a change to a package comes with a changeset, written by `npx changeset` (which packages, how
much, and the line for their changelogs) and committed with the change; merge, then merge the **Version Packages** pull
request to publish the public packages to npm. Every green push to a branch previews them on
[pkg.pr.new](https://pkg.pr.new) first, and `main` too, at `@main`, until npm releases are on. `@curlytail/core` and
`@curlytail/sdk` are public, what an app installs, `@curlytail/pegboard`, the UI kit, and `@curlytail/ai-cli`, the
`curlytail-ai` command, one bundle; every other package is private, and never published.
[`.changeset/README.md`](.changeset/README.md) says when a changeset's needed, how a release is made, and what a package
needs before it's published.

## Deploying the studio

`vp run deploy studio` builds `apps/studio` and deploys it to Cloudflare Pages, as the static sites are, at
`curlytail.pages.dev`: its page as static files, its server a Function on `/api/*` and `/published/*` over R2, all
behind Cloudflare Access. Only the emails in `ACCESS_EMAIL` sign in, `/published/` is open to apps, and the server
checks Access's token itself. Then it
checks from outside: the API asks for a login, and, with an Access service token, what it publishes reads back from
`/published/` with none. It reads every setting from the environment, and never asks for one. `--branch feat/x` deploys
that branch's preview beside the live studio, and `vp run deploy prune --branch feat/x` takes it down; `vp run deploy`
alone lists every command. From GitHub, **Deploy studio** does the
same: by hand from the Actions tab (a branch's preview when one's named), or after each green push to `main` once the repository
variable `DEPLOY_STUDIO` is `true`. With `DEPLOY_PREVIEWS` `true`, each branch gets a preview of its own after CI, and
**Prune previews** takes it down when the branch is deleted ([`apps/studio/README.md`](apps/studio/README.md) says what
to set up).

Anywhere else that runs Node, or in a container, `serveStudio` (`@curlytail/server/node`) serves the built studio and
its server from one process, over files or any bucket that speaks S3, behind one shared password you set in the
host's own secrets ([`packages/server`](packages/server#the-studio-on-any-node-host-or-container)).

The static sites, listed in `buildtools/deploy/sites.ts` (pegboard's playground, its docs and demos, and the stories
app at `curlytail-app.pages.dev`, its kit installed beside it for the studio to load), deploy to Cloudflare Pages, open to anyone: `vp run deploy sites` from a shell, or from GitHub once the repository
variable `DEPLOY_SITES` is `true`, `main` as each live site and every other branch a preview of its own, deleted with
the branch by **Prune previews**.

## Layout

| Folder                  | What it is                                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `packages/`             | The foundation (`core`, `sdk`, `editor`), the hosts (`server`, `studio`), and `pegboard`, the UI kit                |
| `packages/modules/`     | Each feature a studio can leave out: visual editing, layouts, releases, the AI, …                                   |
| `packages/third-party/` | Packages that know nothing of Curlytail: jsonpad, ghostwriter, sitereader, lastgood, feedshape, mcpline, sitefolder |
| `apps/`                 | What's deployed: the studio, and the AI's command                                                                   |
| `examples/`             | Apps to read and test against                                                                                       |
| `buildtools/`           | The repo's own scripts: checks, previews, deploying                                                                 |
| `docs/`                 | The docs site; `docs/public/brand/` has the logo, the favicon and each package's mark (`buildtools/brand/`)         |
