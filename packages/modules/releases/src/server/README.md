# releases/src/server

The module's server part. It's typed by the little of the server it reads (`../types/`), so it imports no host, and
by the sdk's contracts for the `builds` and `extensions` services.

| File                 | What it is                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------- |
| `routes.ts`          | `releasesRoutes(router, modules)`: every route; `publishSent` and `deployTo`, which it runs |
| `publishing.ts`      | `releasesService`: a library's drafts published on the server, and a release made live      |
| `publication.ts`     | `publishProblem`, what's wrong with what's sent to publish; `drawnBy`, what to check        |
| `buildCheck.ts`      | `cantDraw(build, drawn)` and `releaseProblem`: what a build couldn't draw                   |
| `installedBuild.ts`  | `installedBuild(modules, context, library)`: an app as it's installed, and what it draws    |
| `releases.ts`        | `releaseStore(store)`: the releases recorded, and `publish`                                 |
| `releaseLook.ts`     | `lookOf`, the hashes of a release's look; `fileHash`, a widget's hash from its file's name  |
| `described.ts`       | `describedReleases`: releases as the pages list them                                        |
| `widgetVersions.ts`  | `widgetVersions(releases)`: each widget's versions, numbered once for the list and History  |
| `deploying.ts`       | `deploying(store)`: where each channel points, every deploy, and `deploy`                   |
| `channelCheck.ts`    | `channelCheck`: whether a release goes on a channel with the apps installed now             |
| `installCheck.ts`    | `installCheck(modules, context, body)`: a build about to be installed, checked              |
| `installedBuilds.ts` | `installedBuilds(modules, context, library)`: what the builds at a library's apps can draw  |
| `releaseReading.ts`  | `releaseReading(store)`: a release as it was published                                      |
| `puttingBack.ts`     | `puttingBack(store, releases)`: a release or a widget's version put back                    |

- `routes.ts` lets a release through only once the `builds` service (its build) and the `extensions` service (its
  dev links and kept copies) let it, and a channel only once `channelCheck` does.
- **The `releases` service** publishes as a page does, with the kit the installed build says it draws
  (`manifestKit`), then puts it on Preview, for an agent on the API. A library whose app has webviews is refused:
  only the studio draws their pages.
- **The service checks no role.** Any module can call it, so its caller holds the person to a publisher first, as the
  AI's `/mcp` tools do.
- `publish` writes a release's files once under `versions/<n>/`, its index last, then its record.
- `deploy` makes a channel's index from the release's, its widgets, layouts and bundle at their paths from the library.
- `publishProblem` refuses a bundle that doesn't hold each widget as its own file does, as only the files are checked.
- `installCheck` checks every library running the build that the person may see (`builds`' `running`).
- `puttingBack` keeps a template copy's draft `template`, as a release has none. It saves the drafts at the revision
  it read them at, so a save made meanwhile is refused (409), never lost.
