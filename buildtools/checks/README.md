# Checks

What a change must pass. `npm run checks` runs the first three, `size.ts` runs after a build, and `audit.ts` needs
the network. Each prints what's wrong and exits with 1, or says all's well.

| Check         | What it holds to                                                                                                        | Run by                |
| ------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `packages.ts` | Every package works once published: each file its entries import is one `npm pack` ships.                               | `npm run checks`      |
| `agnostic.ts` | Curlytail knows no app: nothing in `packages/` names where an app is served (a local port, a deployed address).         | `npm run checks`      |
| `modules.ts`  | Imports point down the layers, modules reach each other through services, and `docs/modules.md` is current (`--write`). | `npm run checks`      |
| `size.ts`     | What a reader downloads of core stays within its budget, gzipped. After a build.                                        | after `npm run build` |
| `audit.ts`    | No high or critical advisory against a dependency, but those it lists, each with why it can wait. Needs the network.    | on its own            |
