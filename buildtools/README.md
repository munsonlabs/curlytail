# Build tools

The scripts the repo runs on itself, all from its root, in TypeScript that Node runs as it is (`node buildtools/…ts`,
no build), checked by `buildtools/tsconfig.json`. None ships in a package.

| Folder                   | What's in it                                                                                               |
| ------------------------ | ---------------------------------------------------------------------------------------------------------- |
| [`checks/`](checks)      | What a change must pass: CI and `npx vp run verify` run them.                                              |
| [`publish/`](publish)    | Publishing packages' previews to pkg.pr.new, once CI passes.                                               |
| [`deploy/`](deploy)      | Deploying the studio, signed in by OIDC, and the static sites on Pages; taking previews down.              |
| [`brand/`](brand)        | Each package's mark, drawn from Curlytail's logo by a script.                                              |
| [`test/`](test)          | The build tools' own tests, and `devServers.ts`: the dev servers a loop test starts, and `until`, its wait |
| [`script.ts`](script.ts) | What the scripts share: `stop`, `report`, the workspaces, a file walker.                                   |

`npm run test:buildtools` runs `test/*.spec.ts`, and `npm run typecheck:buildtools` checks the types. Run both from the
root: the tests read the repo's files from there.
