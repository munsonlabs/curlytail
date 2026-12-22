<div align="center">

<img src="buildtools/brand/marks/curlytail.svg" height="120" alt="Curlytail">

# Curlytail

Widgets as JSON, the studio that edits them, and the server that publishes them.

[![Build](https://github.com/munsonlabs/curlytail/actions/workflows/release.yml/badge.svg?branch=main)](https://github.com/munsonlabs/curlytail/actions/workflows/release.yml?query=branch%3Amain) [![Status](https://img.shields.io/badge/status-being%20built-d98a4e)](https://github.com/orgs/munsonlabs/projects/1)

</div>

---

Widgets as JSON, drawn by an app's own components; a studio that edits them; a server that publishes them. An app
gives Curlytail a kit, and its widgets can change from then on without a release of the app.

**The docs: [curlytail-docs.pages.dev](https://curlytail-docs.pages.dev).** Start at
[What Curlytail is](https://curlytail-docs.pages.dev/guide/getting-started/introduction), then
[Install into an app](https://curlytail-docs.pages.dev/guide/getting-started/installing).

## Packages

The foundation every app and studio uses, the hosts that run a studio, the UI kit, and the AI's command.

| Package                                    | Published                                                                                                            | What it is                                                                                   |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| [`@curlytail/core`](packages/core)         | [![npm](https://img.shields.io/npm/v/@curlytail/core?label=)](https://www.npmjs.com/package/@curlytail/core)         | Widgets as data: JSON trees of blocks bound to your composables, drawn by `<Widget>`         |
| [`@curlytail/sdk`](packages/sdk)           | [![npm](https://img.shields.io/npm/v/@curlytail/sdk?label=)](https://www.npmjs.com/package/@curlytail/sdk)           | Curlytail without a screen: the server's client, checking a kit, and the `curlytail` command |
| [`@curlytail/editor`](packages/editor)     | Inside `@curlytail/studio`                                                                                           | The editor as a component: the canvas, its panels, the widget as JSON, its issues, and undo  |
| [`@curlytail/server`](packages/server)     | Inside `@curlytail/studio`                                                                                           | The studio's server: its API and what's published, as a Worker or on any Node host           |
| [`@curlytail/studio`](packages/studio)     | [![npm](https://img.shields.io/npm/v/@curlytail/studio?label=)](https://www.npmjs.com/package/@curlytail/studio)     | The studio in one package: its app, the editor alone, its API, and each module               |
| [`@curlytail/pegboard`](packages/pegboard) | [![npm](https://img.shields.io/npm/v/@curlytail/pegboard?label=)](https://www.npmjs.com/package/@curlytail/pegboard) | The UI kit an editor in Vue is made of, on Reka UI; it imports nothing of Curlytail          |
| [`@curlytail/ai-cli`](packages/ai-cli)             | [![npm](https://img.shields.io/npm/v/@curlytail/ai-cli?label=)](https://www.npmjs.com/package/@curlytail/ai-cli)     | The `curlytail-ai` command: the AI on your own Claude Code login, as one bundle              |

- **Modules** (`packages/modules/`): each feature a studio can leave out, in one list its pages and its API share, each
  an entry of `@curlytail/studio`: `ai`, `builds`, `extensions`, `inspector`, `layouts`, `releases` and `webviews`
  ([Modules](https://curlytail-docs.pages.dev/studio-package/the-studio/modules)).
- **Third-party** (`packages/third-party/`): packages that know nothing of Curlytail: `jsonpad`, `ghostwriter`,
  `sitereader`, `thinwire`, `lastgood`, `feedshape`, `mcpline` and `tokengate`.

## Apps

| App                            | What it is                                                                                           |
| ------------------------------ | ---------------------------------------------------------------------------------------------------- |
| [`apps/studio`](apps/studio)   | The studio as it's deployed: plain static files on Cloudflare Pages                                  |
| [`apps/api`](apps/api)         | The studio's API as it's deployed: a Cloudflare Worker over R2, at an address of its own             |
| [`packages/ai-cli`](packages/ai-cli)           | `@curlytail/ai-cli`, the `curlytail-ai` command: the AI on your own Claude Code login                |
| [`apps/example`](apps/example) | The example app, the deployed demo: a news app's kit, its feed, its newsroom (`npm run dev:example`) |

The docs site, `curlytail-docs.pages.dev`, is built from its own branch, `docs`, which adds `apps/docs` to main and is
rebased onto it as main moves.

## Running it

Everything runs through [vite-plus](https://www.npmx.dev/package/vite-plus) and its `vp` command. Without vite-plus
installed globally, `vp` is `npx vp`, here and wherever this repo's READMEs name it.

```bash
npm install                                     # Node is the version in .node-version, which fnm reads (nvm doesn't)
npx vp config --no-agent                        # the git hooks: vp check --fix on what you stage (--no-agent: AGENTS.md is ours)
npx vp exec playwright install chromium webkit  # browsers for the test/browser/ specs

npm run dev:example                             # the studio on 5197, its API on 5198, the example's feed on 5320 and newsroom on 5330
npm run dev:oidc                                # the same, signing in through an OIDC provider in Docker
npx vp check                                    # format, lint and types
npx vp run -r typecheck                         # every package's types, each by its own tsconfig
npm run test:buildtools                         # the build tools' own tests (buildtools/test/), from the root only
npm run typecheck:buildtools                    # the build tools' types
npx vp run verify                               # every check CI runs, and every package's build
```

In the docs: [Run a studio](https://curlytail-docs.pages.dev/guide/getting-started/running-a-studio) walks through the loop,
and [the example's README](apps/example/README.md) says how the feed draws a library named `Example`.

## Working on it

A package's own README says what it holds and how its parts work together.

- **Builds.** A package's `vite.config.ts` calls `curlytailLibrary` (`packages/vite.lib.ts`) with its entries, each
  built to `dist/` as `.mjs` with its types. Vue and the repo's packages are left out, but a private one a public
  package carries is `bundled` (the sdk's `@munsonlabs/tokengate`).
- Pegboard and the third-party packages, knowing nothing of Curlytail, build on shipkit's own config.
- An app's config is shipkit's `vueConfig(import.meta.url)`: its folders come from the config's own, so it builds the
  same run from anywhere (`vp build --config apps/example/feed/vite.config.ts` from the root).
- **Tests.** `test/**/*.spec.ts` run in happy-dom, and `test/browser/*.spec.ts` in real Chromium and WebKit. They read
  every other package from source, through the `curlytail-source` entries in their `exports`
  (`packages/vite.source.ts`; the example's own packages through `sourceAliasesIn`), so nothing is built first.
- **A test waits for state, not time**: on the thing itself (`expect.element(…)`, `expect.poll`, `vi.waitFor`), never
  a sleep. The one exception is a test showing something doesn't happen: it may wait a short, fixed time, since no
  state can show an absence.
- CI's runners are slower than any laptop, so a wait that can be slow there names its limit (`vi.waitFor`'s own is 1s,
  `expect.element`'s 5s), and the test's own timeout leaves room for it.
- A hook that loads a lot loads it in parts, each under its own limit. One that passes only on a quiet machine fails
  on CI: run it with `--maxWorkers=2` while another package's tests run.

CI (`.github/workflows/ci.yml`) runs on every push, a newer push to a branch cancelling the run before it, and on a
pull request as it opens (on each push, for a fork's). `npx vp run verify` runs the same steps locally, each cached on
what it reads:

- `vp check`: format, lint and types.
- Every package's tests, the browser specs in Chromium; in WebKit too on `main` and as a pull request opens, not on
  each push after it.
- The whole loop in Chromium (`apps/studio/test/loop/`): a widget of the feed's kit edited in the studio, published
  through the API, and drawn by the feed.
- `npm run build`, with core's and pegboard's sizes against their budgets.
- `npm run checks` ([`buildtools/checks`](buildtools/checks)), every package's type check, and
  `node buildtools/checks/audit.ts`.

Pegboard's screenshots aren't among them: their baselines are drawn on one machine, and checked there by pegboard's
`npm run test:shots`.

## Releasing

- A change to a published package comes with a changeset (`npx changeset`), committed with the change.
- Once it's merged, `main` opens a **Version Packages** pull request; merging that publishes to npm.
- Every green push previews the public packages on [pkg.pr.new](https://pkg.pr.new); `main` at `@main`.
- Publishing to npm is off until a person sets the repository's `PUBLISH_PACKAGES` variable and `NPM_TOKEN` secret.
- The Published column above says which packages reach npm; every other package stays private.

[`.changeset/README.md`](.changeset/README.md) says when a changeset's needed and how a release is made.

## Deploying

- **A studio of your own**: in the docs,
  [Deploying a studio](https://curlytail-docs.pages.dev/guide/guides/deploying-a-studio), its page on any static host and its
  API as a Worker or on Node.
- **This repository's studio**: `vp run deploy api`, then `vp run deploy studio`, or **Deploy studio** from GitHub
  ([`apps/studio`](apps/studio/README.md#deploying-it) says what to set up).
- **The static sites** (pegboard's playground, the example app): `vp run deploy sites`, or from GitHub
  once `DEPLOY_SITES` is `true`.
- `vp run deploy` alone lists every command; [`buildtools/deploy`](buildtools/deploy) says what each does.

## Layout

| Folder                  | What it is                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| `packages/`             | The foundation (`core`, `sdk`, `editor`), the hosts (`server`, `studio`), and `pegboard`, the UI kit         |
| `packages/modules/`     | Each feature a studio can leave out: the AI, builds, extensions, visual editing, layouts, releases, webviews |
| `packages/third-party/` | Packages that know nothing of Curlytail: jsonpad, ghostwriter, sitereader, lastgood, and more                |
| `apps/`                 | What's deployed: the studio, its API, the AI's command, and the example app                                  |
| `buildtools/`           | The repo's own scripts: checks, previews, deploying, and the brand's marks                                   |

- [`IMPROVEMENTS.md`](IMPROVEMENTS.md) is what's next: what's done, being done, not working yet, and later.
- `buildtools/brand/marks/` holds the logo and each package's mark, drawn by `buildtools/brand/`.
- `buildtools/checks/modules.md` is how the packages link up (`buildtools/checks/modules.ts` writes it).
