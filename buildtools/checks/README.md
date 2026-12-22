# Checks

What a change must pass: `npx vp run verify` and CI run them all, as `npm run checks` and, after a build,
`npm run checks:built`. Each prints what's wrong and exits with 1, or says all's well. CI also runs `npm audit`,
which fails on a high or critical advisory (`.npmrc`'s `audit-level`).

| Check              | What it holds to                                                                                                    | Run by                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `studioPackage.ts` | `@curlytail/studio` has each entry it should, a module's in its two halves, ships its build alone, carries no peer. | `npm run checks`                   |
| `agnostic.ts`      | Curlytail knows no app: nothing in `packages/` names where an app is served, or the example.                        | `npm run checks`                   |
| `modules.ts`       | Imports point down the layers, modules reach each other through services, and `modules.md` is current (`--write`).  | `npm run checks`                   |
| `readmes.ts`       | READMEs and docs pages skim: short cells and paragraphs, and every link to the docs site at a page that's there.    | `npm run checks`                   |
| `size.ts`          | What a reader downloads of each package named stays within its `size-budget.json`.                                  | `npm run checks:built`             |
| `stylesheet.ts`    | Core's built stylesheet holds every token's default and every block's CSS.                                          | `npm run checks:built`             |
| `bareApp.ts`       | A fresh app with core and Vue alone builds, asking for none of core's optional peers.                               | `npm run checks:built`             |
| `outsideApp.ts`    | An app outside the repo installs `@curlytail/studio` packed, mounts it with two modules, runs their server parts.   | `npm run checks:built`             |
| `packages.ts`      | Every public package ships each file its `exports` and `bin` name, and each folder of its `files`.                  | `npm run checks:built`, publishing |

- `modules.ts` holds the layers: the foundation (core, sdk, editor) imports no host or module, a host no module, and a
  module only the foundation and pegboard, each through an exported entry. A module's tests may run it with others.
- A module's `studio.js` loads its components lazily, importing no `.vue` at the top. Every service a package asks for
  (`service('name')`) is in its `curlytail.uses` or `provides`, and one provided by none is shown on the map.
- `modules.ts` also holds `apps/studio`, `apps/api` and `apps/example` to `@curlytail/studio`'s entries and its peers,
  as an app outside the repo imports them. Only `packages/studio/bundle/`, what the studio is published with, imports
  any package.
- It fails a relative import that leaves its own workspace, but for the repo's own config: `RELATIVE_REACH` names each,
  with why it may be reached.
- `studioPackage.ts` holds each entry to its source, and its build to its source's path. A module's entry has `node` and
  `worker` halves, its server part, and a `default`, its studio part. Every other public package is its peer.
- `readmes.ts` reads every README and every page in `apps/docs/content`, counting a link or a picture by its text:
  - a table cell is 120 characters at most;
  - a paragraph of prose is 480 at most, four lines of 120 (a list, a table, code and front matter aren't counted);
  - a link to `curlytail-docs.pages.dev` names a page in `apps/docs/content`, its path without the numbers that order it.
- Given folders or files (`node buildtools/checks/readmes.ts packages/studio`), `readmes.ts` checks only those.
- `size.ts` measures each entry a reader's page loads with the scripts it loads at once, gzipped together as an app's
  bundler joins them, and a stylesheet alone. It runs on core and pegboard (`node buildtools/checks/size.ts packages/core`).
  A budget is raised on purpose, in the change that needs it.
- `bareApp.ts` and `outsideApp.ts` build their scratch apps under `node_modules/.cache/`.
- The repo has core's optional peers installed for its own tests, so `bareApp.ts` notes each one the build asks for
  instead of uninstalling them, and fails on any.
