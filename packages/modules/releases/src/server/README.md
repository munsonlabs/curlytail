# releases/src/server

The module's server part. It's typed by the little of the server it reads (`../types/`), so it imports no host.

| File                 | What it is                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------ |
| `routes.ts`          | `releasesRoutes(router, modules)`: every route the module answers                          |
| `publication.ts`     | `publishProblem`, what's wrong with what's sent to publish; `drawnBy`, what to check       |
| `buildCheck.ts`      | `cantDraw(build, drawn)` and `releaseProblem`: what a build couldn't draw                  |
| `releases.ts`        | `releaseStore(store)`: the releases recorded, and `publish`                                |
| `releaseLook.ts`     | `lookOf`, the hashes of a release's look; `fileHash`, a widget's hash from its file's name |
| `described.ts`       | `describedReleases`: releases as the pages list them                                       |
| `deploying.ts`       | `deploying(store)`: where each channel points, every deploy, and `deploy`                  |
| `channelCheck.ts`    | `channelCheck`: whether a release goes on a channel with the apps installed now            |
| `installCheck.ts`    | `installCheck(modules, context, body)`: a build about to be installed, checked             |
| `installedBuilds.ts` | `installedBuilds(modules, context, library)`: what the builds at a library's apps can draw |
| `releaseReading.ts`  | `releaseReading(store)`: a release as it was published                                     |
| `puttingBack.ts`     | `puttingBack(store, releases)`: a release or a widget's version put back                   |

**`routes.ts`** answers each route:

- a library's releases, channels and deploys, listed;
- a release published, once the build it's for (`builds`) and its extensions (`extensions`) let it;
- a channel pointed at one, once `channelCheck` lets it;
- a release restored, and a widget's versions and rollback;
- a build about to be installed, checked (`installCheck`);
- what the builds installed at a library's apps can draw (`installedBuilds`).

**`publication.ts`.** `publishProblem` says what's wrong in a sentence. `drawnBy` gives the publication's widgets and
layouts, to check.

**`buildCheck.ts`.** `cantDraw` is the first thing a build couldn't draw. `releaseProblem` says it in a sentence, or
gives nothing.

**`releases.ts`** lists the releases newest first. `publish` writes a release's files once under `versions/<n>/`, its
index last, then its record.

**`releaseLook.ts`.** `lookOf` hashes what a release carries besides its widgets.

**`described.ts`** gives each widget's version, and what changed since the release before.

**`deploying.ts`.** `deploy` makes a channel's index from a release's, with every widget in it up to `MOST_INLINE`.

**`channelCheck.ts`** gives a note when another build still draws the release, else says why it can't go.

**`installCheck.ts`** checks the build against the Live and Preview releases of every library running it that the
person may see (`builds`' `running`). Each problem names the library and release.

**`installedBuilds.ts`** names each build with its version, and adds the blocks the library's extensions add
(`extensions`). A build that can't be read is left out.

**`releaseReading.ts`** reads a release's index, widgets, layouts and the build it was for.

**`puttingBack.ts`** restores a release to the drafts. It also gives a widget's versions, one of them, and rolls a
widget back to one. A copy of a template widget put back keeps its draft's `template`.
