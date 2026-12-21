# builds/src/vite

The `./vite` entry: an app installed beside its pages, and nothing of Node anywhere else in the package.

| File                   | What it is                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------ |
| `curlytail.ts`         | `curlytail(options)`, the plugin                                                                       |
| `options.ts`           | `optionsProblem(options)`: what's wrong with them, as a sentence, or nothing                           |
| `studioEntry.ts`       | `studioEntryConfig`: the studio entry's own Vite build                                                 |
| `devInstall.ts`        | `devInstall`: the install built in watch mode into a folder, for `vite dev`                            |
| `serveFolder.ts`       | `serveFolder(at, folder)`: that folder served at `at` as a static host would                           |
| `readShared.ts`        | `readShared(root, alias)`: the modules a page shares, and its key                                      |
| `sharedFromThePage.ts` | `sharedFromThePage()`, the plugin for any other build a page loads (a kit extension); `resolvesInNode` |
| `sharedModules.ts`     | `sharedModules(shared)`, the plugin leaving each shared module out of the bundle                       |
| `lookupsOnThePage.ts`  | `lookupsOnThePage(code, shared)`: a built chunk's imports of a shared module, made lookups             |
| `writeAppJson.ts`      | `readBuild(folder)`, a build's files and version, and `writeAppJson(folder, fields, build)`            |
| `buildInstall.ts`      | `buildInstall`: the install built for `vite build`                                                     |
| `webviewPage.ts`       | `webviewConfig`: a webview's page built by its own config; `pagesIn`, `installFrom`, `missingWebview`  |
| `kitOf.ts`             | `kitOf({ root, entry, alias })`: the studio entry's `kitManifest`, or why it couldn't be read          |
| `elementBuild.ts`      | `elementConfig`: the element's own Vite build, `element/build.js` and `build.css`                      |
| `elementScript.ts`     | `ELEMENT_SCRIPT`, the install's `element.js`                                                           |
| `buildLabel.ts`        | `buildLabel(root, label)`: what people call a build                                                    |

**`curlytail.ts`.** In `vite dev`, the plugin serves the install and runs `devInstall`. It doesn't in a server that
watches nothing, which only loads modules. In `vite build`, it runs `buildInstall` into the site's build at `at`, and
says so when `app.json` names a studio on this machine. Each webview's page goes at `webviewsAt` when it's given, and
`vite dev` serves it there too. Its `api.studioEntry()` is the studio entry's path, for the `curlytail` command.

**`studioEntry.ts`** builds one ES module and its stylesheet. It has the app's aliases, but not those of a shared
module, and writes its paths from the app's folder wherever it's run.

**`devInstall.ts`** builds the studio entry, each webview's page and the element. After each build, one at a time, it
works out again what the kits can draw with the studio entry, and writes `app.json`.

**`serveFolder.ts`** answers a folder's address with its `index.html`. It serves to any origin, and never caches.

**Shared modules.** These leave Vue and Curlytail out of a build, for the page that loads it to give.

- `readShared` reads the shared modules and the key (`@curlytail/core/shared`) through a Vite of its own, closed once
  read.
- `sharedFromThePage` reads the shared modules as its config is, and drops the aliases that would run one from source.
  Then it leaves them out and looks them up as `sharedModules` does. `resolvesInNode` says whether Node can follow an
  alias.
- `sharedModules` leaves each shared module out of the bundle, then makes its imports lookups on the page with
  `lookupsOnThePage`.
- `lookupsOnThePage` makes each import `await globalThis.__curlytail.load(id)`, with the names the bundler wrote for it.
  One the page's copy lacks throws a sentence where it's used.

**`writeAppJson.ts`.** `readBuild` reads every file in the folder, and a hash of them as its version, so the same files
are the same version. `writeAppJson` writes `app.json` with them, and its `label`, `base`, `studio` and `preview`.

**`buildInstall.ts`** reads the kit. It builds the studio entry, each webview's page (or into the site at `webviewsAt`),
the kits' `kit.json` (`writeKits`) and the element in a folder apart. Then it copies them to `<at><version>/`, and
writes `app.json` beside it with `base` and `webviews`.

**`webviewPage.ts`.** `webviewConfig` builds a webview's page from its own folder, and tells it where its install is
(`CURLYTAIL_INSTALL`). `pagesIn` says where each page is from `app.json`. `installFrom` says where the install is from
each page, in the version's folder or at `webviewsAt` (`pathBetween`). `missingWebview` finds a page for a webview the
entry hasn't got.

**`kitOf.ts`** runs the studio entry in Node through a Vite server of its own.

**`elementBuild.ts`** builds the app's element module with `@curlytail/builds/element`'s `defineInstallElement` and
Curlytail's styles, with Vue and Curlytail in it.

**`elementScript.ts`** reads `app.json` beside it, then loads the version's element and defines it for the studio
`app.json` names.

**`buildLabel.ts`** takes `APP_LABEL`, else `label`, else the commit's tag.
