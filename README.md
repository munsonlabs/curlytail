<div align="center">

<img src="docs/public/brand/marks/curlytail.svg" height="120" alt="Curlytail">

# Build Curlytail from nothing

A hands-on tutorial: you build Curlytail's engine yourself, one idea at a time.

</div>

Widgets as JSON, drawn by an app's own components, with a live preview beside every step and tests that say when each
part is done.

```sh
# beside your curlytail repo: git worktree add ../curlytail-tutorial tutorial (from inside curlytail)
npm install
npm run dev          # the tutorial, at http://localhost:5300
npm run check 1      # milestone 1's tests (and every earlier one's) against your code
npm run app feed     # from milestone 10: the stories feed your Curlytail draws, at http://localhost:5310
```

[GUIDE.md](GUIDE.md) says how to follow it, chapter by chapter, with the tickets for each. It's complete through
Curlytail's milestone 9 in 22 chapters (0 to 21): the engine, the studio, releases, the AI, and shipping it, a studio
served from one Node process behind a password. Where to go after the last is in GUIDE.md's "The end of the road".

## How it's laid out

| Folder           | What it is                                                                                   |
| ---------------- | -------------------------------------------------------------------------------------------- |
| `workspace/`     | A link to **your** Curlytail, the `curlytail` repo's `main` beside this folder (`../curlytail`). |
| `tests/`         | Each milestone's finish line, `mNN.spec.js`, run by `npm run check N`.                         |
| `solutions/`     | A reference solution for each milestone, `mNN/`. The site runs them as its live previews.    |
| `site/`          | The tutorial site: Vue and Vite, written from scratch. Chapters are in `site/chapters/`.     |
| `scripts/`       | `check.js`, which runs a milestone's tests; `app.js`, which runs an app; `run.js`, a module. |

## The loop

1. Read a chapter: the problem, then the answer built in small steps, with a live version to poke.
2. Build it in `workspace/`, in the same packages, folders and files as the prototype (`curlytail-prototype`), with
   the same names and JSON.
3. `npm run check N` until it's green. Earlier milestones' tests run too, so nothing you built breaks.
4. Compare with the prototype's real file. With its repo beside this one (`../curlytail-prototype`), the site shows it
   inline; otherwise it links to GitHub.

## Running the apps

From milestone 10 your Curlytail draws real apps, laid out as the prototype lays them out: the stories example's kit
(`examples/stories/packages/kit`, the package `stories-kit`) and its feed (`examples/stories/apps/feed`), then, from
milestone 12, the studio (`apps/studio`), which mounts the editor (`packages/editor`). Each runs with Vite on
http://localhost:5310, its imports of `@curlytail/core`, `@curlytail/editor` and `stories-kit` pointing into the tree it's
run from:

```sh
npm run app feed                      # your feed, in workspace/
npm run app feed -- --solution        # the newest solution's feed
npm run app studio -- --solution 12   # milestone 12's studio
npm run app live                      # from milestone 13: the feed built with its kit installed, on 5311, and the studio
npm run app local                     # from milestone 14: the feed's dev server on 5311, its kit rebuilt as you save
```

From milestone 13 the studio has a server (`packages/server`), which `npm run app` runs in the studio's dev server for
`/api/` and `/published/`, keeping what's published in `.live/`. `npm run app live` builds the feed as it's deployed
(`node scripts/build.js <tree> <folder>`: through the feed's own `vite.config.ts` when it has one, else its
`install/installApp` added to a build of the tutorial's, `VITE_PUBLISHED` the studio's
`/published/stories/`), serves it, and starts the studio built with `VITE_APP_ADDRESS`, the feed's install. From
milestone 14 the install is the builds module's `curlytail()` (`@curlytail/builds/vite`), which `npm run app live` builds
with, and the studio's server runs as your own `curlytailServer()` (`@curlytail/server/node`). `npm run app local` runs
the loop as you work on it: the feed in Vite's dev server, `curlytail()` serving its install at `/curlytail/` and
rebuilding it as you save, beside the studio. The feed's dev install is built into its own `node_modules/.curlytail/`,
so run it or your repo's own dev command, not both. From milestone 15 the server keeps libraries as well (drafts with
their revisions, history, the trash, images), in the same `.live/` folder, over `fileStorage`; its API is the sdk's
(`packages/sdk`: `@curlytail/sdk/api`, `/server`, `/client`, `/login`), which the tests and the apps read from source too. From
milestone 16 the studio is `@curlytail/studio`'s `createStudioApp`, built of modules, and its server mounts the
modules' server parts your tree lists: `apps/studio/functions/[[path]].ts`'s `serverModules`, as your repo keeps them,
or `apps/studio/server/modules.js`, the solution's.

The feed draws what's published: `npm run app feed` first runs its `publish.ts`, which writes the kit's widgets into the
feed's `public/published/` (each widget's file, then `index.json`), and the feed loads them a widget at a time. A kit
holds `.vue` blocks, which Node can't import on its own, so a script that uses one runs through Vite:

```sh
node scripts/run.js workspace/examples/stories/apps/feed/publish.ts
```

## Keeping the tutorial right

`npm run test:solutions` runs every milestone's solution against its own tests, and every earlier milestone's. A
chapter's code and its solution must agree: when you change one, change the other, and run it.

## Adding a chapter

1. Write its solution, `solutions/mNN/`: the previous milestone's files, plus what this chapter adds.
2. Write its finish line, `tests/mNN.spec.js`, importing Curlytail only by its package names (`@curlytail/core`,
   `@curlytail/core/editing`, `@curlytail/core/layout`, `@curlytail/editor`, `@curlytail/server`, `@curlytail/sdk/client`,
   `@curlytail/studio`, `@curlytail/inspector`, `@curlytail/releases/server`, `@curlytail/ai/requests`,
   `@curlytail/server/node`, `@munsonlabs/sitefolder`), a package that's new given its alias in `aliases.js`, and
   `npm run test:solutions`.
3. Write its page, `site/chapters/CNNName.vue`, from the parts in `site/components/` (Step, CodeBlock, Callout, TryIt,
   YourTurn, FinishLine, SolutionPeek, CompareReal, CheckYourself), and give it its `page` in `site/chapters/index.js`.
