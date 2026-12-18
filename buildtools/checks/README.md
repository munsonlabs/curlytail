# Checks

What a change must pass. `npx vp run verify` runs all but `audit.ts`, which needs the network and runs in CI. Each
prints what's wrong and exits with 1, or says all's well.

| Check         | What it holds to                                                                                                                                                                                                                    | Run by                     |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `packages.ts` | Every package works once published: each file its entries import is one `npm pack` ships.                                                                                                                                           | `npm run checks`, `verify` |
| `agnostic.ts` | Curlytail knows no app: nothing in `packages/` names where an app is served (a local port, a deployed address), or an example (its folder, or one of its packages).                                                                 | `npm run checks`, `verify` |
| `modules.ts`  | Imports point down the layers, modules reach each other through services, and `docs/modules.md` is current (`--write`).                                                                                                             | `npm run checks`, `verify` |
| `size.ts`     | What a reader downloads of core stays within its budget: each entry a reader's page loads with what it loads at once, gzipped together, and the stylesheet, which holds every token's default and every block's CSS. After a build. | `verify`, CI               |
| `audit.ts`    | No high or critical advisory against a dependency, but those it lists, each with why it can wait. Needs the network.                                                                                                                | CI                         |
