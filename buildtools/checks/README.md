# Checks

What a change must pass. `npx vp run verify` runs all but `audit.ts`, which needs the network and runs in CI. Each
prints what's wrong and exits with 1, or says all's well.

| Check         | What it holds to                                                                                                   | Run by                     |
| ------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| `packages.ts` | Every package works once published: each file its entries import is one `npm pack` ships.                          | `npm run checks`, `verify` |
| `agnostic.ts` | Curlytail knows no app: nothing in `packages/` names where an app is served, or the example.                       | `npm run checks`, `verify` |
| `modules.ts`  | Imports point down the layers, modules reach each other through services, and `modules.md` is current (`--write`). | `npm run checks`, `verify` |
| `readmes.ts`  | READMEs and docs pages skim: short cells and paragraphs, and every link to the docs site at a page that's there.   | `npm run checks`, `verify` |
| `size.ts`     | What a reader downloads of core stays within its budget. After a build.                                            | `verify`, CI               |
| `bareApp.ts`  | A fresh app with core and Vue alone builds, asking for none of core's optional peers. After a build.               | `verify`, CI               |
| `audit.ts`    | No high or critical advisory against a dependency, but those it lists. Needs the network.                          | CI                         |

- `modules.md`, in this folder, is the map `modules.ts` writes: what each package uses and provides.
- `agnostic.ts` looks for a local port or a deployed address in code, and for the example (`apps/example`, or one of
  its packages) anywhere.
- `readmes.ts` reads every README and every page in `apps/docs/content`, counting a link or a picture by its text:
  - a table cell is 120 characters at most;
  - a paragraph of prose is 480 at most, four lines of 120 (a list, a table, code and front matter aren't counted);
  - a link to `curlytail-docs.pages.dev` names a page in `apps/docs/content`, its path without the numbers that order it.
- The docs' pages are on the `docs` branch, so on main, with no `apps/docs/content`, `readmes.ts` doesn't check links
  to the docs site. The `docs` branch checks them, and its CI with them.
- Given folders or files (`node buildtools/checks/readmes.ts packages/studio`), `readmes.ts` checks only those.
- `size.ts` measures each entry a reader's page loads with what it loads at once, gzipped together, and the
  stylesheet, which holds every token's default and every block's CSS.
- `bareApp.ts` builds a scratch app importing core's main entry and its stylesheet with Vite, under
  `node_modules/.cache/`. The repo has the optional peers installed for its own tests, so the check notes each one the
  build asks for instead, and fails on any.
- `audit.ts` says, for each advisory it lets through, why it can wait. It lets none through.
