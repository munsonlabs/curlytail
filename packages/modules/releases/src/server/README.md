# releases/src/server

The module's server part, typed by the little of the server it reads (`../types/`), so it imports no host.

| File             | What it is                                                                                                                                                        |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `routes.ts`      | `releasesRoutes(router, { service })`: a library's releases listed, and one published once the build it's for (`builds`) and its extensions (`extensions`) let it |
| `publication.ts` | `publishProblem`, what's wrong with what's sent to publish, in a sentence; `drawnBy`, its widgets and layouts, to check                                           |
| `buildCheck.ts`  | `releaseProblem(build, drawn)`: the first thing a build couldn't draw, in a sentence, or nothing                                                                  |
| `releases.ts`    | `releaseStore(store)`: the releases recorded, newest first, and `publish`, a release's files written once under `versions/<n>/`, its index last, then its record  |
| `releaseLook.ts` | `lookOf`, the hashes of what a release carries besides its widgets; `fileHash`, a widget's hash from its file's name                                              |
| `described.ts`   | `describedReleases`: releases as the pages list them, each widget's version and what changed since the release before                                             |
