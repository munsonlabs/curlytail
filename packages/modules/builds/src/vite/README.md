# builds/src/vite

The `./vite` entry: an app installed beside its pages, and nothing of Node anywhere else in the package.

| File                   | What it is                                                                                                      |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| `curlytail.ts`         | `curlytail(options)`, the plugin                                                                                |
| `options.ts`           | `optionsProblem(options)`: what's wrong with them, as a sentence, or nothing                                    |
| `studioEntry.ts`       | `studioEntryConfig`: the studio entry's own Vite build                                                          |
| `devInstall.ts`        | `devInstall`: the install built in watch mode into a folder, for `vite dev`                                     |
| `takingTurns.ts`       | `takingTurns()`: a plugin for each of builds in one process, so no two read their modules at once               |
| `serveFolder.ts`       | `serveFolder(at, folder)`: that folder served at `at` as a static host would                                    |
| `readShared.ts`        | `readShared(root, resolving)`: the modules a page shares, and its key                                           |
| `resolving.ts`         | `Resolving`: the app's aliases and conditions, carried to each build of its install so they read the same files |
| `sharedFromThePage.ts` | `sharedFromThePage()`, the plugin for any other build a page loads (a kit extension); `resolvesInNode`          |
| `sharedModules.ts`     | `sharedModules(shared)`, the plugin leaving each shared module out of the bundle                                |
| `lookupsOnThePage.ts`  | `lookupsOnThePage(code, shared)`: a built chunk's imports of a shared module, made lookups                      |
| `writeAppJson.ts`      | `readBuild(folder)`, a build's files and version, and `writeAppJson(folder, fields, build)`                     |
| `buildInstall.ts`      | `buildInstall`: the install built for `vite build`                                                              |
| `webviewPage.ts`       | `webviewConfig`: a webview's page built by its own config; `pagesIn`, `installFrom`, `missingWebview`           |
| `kitOf.ts`             | `kitOf({ root, entry, resolving })`: the studio entry's `kitManifest`, or why it couldn't be read               |
| `elementBuild.ts`      | `elementConfig`: the element's own Vite build, `element/build.js` and `build.css`                               |
| `elementScript.ts`     | `ELEMENT_SCRIPT`, the install's `element.js`                                                                    |
| `buildLabel.ts`        | `buildLabel(root, label)`: what people call a build                                                             |

- `curlytail.ts` does nothing in a dev server that watches nothing, which only loads modules. Its `api.studioEntry()`
  is the studio entry's path, for the `curlytail` command.
- `devInstall.ts` watches every part at once, but they take turns reading their modules: Vue's plugin keeps what it's
  read of a `.vue` file for the whole process, so builds with other roots would mix up a component's scoped styles.
  After each build it works out again what the kits can draw, and writes `app.json`, one at a time.
- `serveFolder.ts` serves to any origin, and never caches.
- `buildInstall.ts` builds into a folder apart, then copies it to `<base><version>/` and writes `app.json` beside it.
- `readBuild` hashes every file in the folder as its version, so the same files are the same version.
- `webviewPage.ts` tells each page where its install is (`CURLYTAIL_INSTALL`), from the version's folder or
  `webviewsBase`.
- `kitOf.ts` runs the studio entry in Node through a Vite server of its own.

**Shared modules** leave Vue and Curlytail out of a build, for the page that loads it to give:

- `readShared` reads them and their key (`@curlytail/core/shared`) through a Vite of its own, closed once read.
- `sharedModules` leaves each out of the bundle, and `lookupsOnThePage` makes each import
  `await globalThis.__curlytail.load(id)`, with the names the bundler wrote for it.
- `sharedFromThePage` does the same for another build, dropping the aliases that would run one from source.
