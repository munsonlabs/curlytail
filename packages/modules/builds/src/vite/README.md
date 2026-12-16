# builds/src/vite

The `./vite` entry: an app installed beside its pages, and nothing of Node anywhere else in the package.

| File                  | What it is                                                                                                                                                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `curlytail.ts`        | `curlytail(options)`, the plugin: in `vite dev` serves the install and runs `devInstall`; in `vite build` writes it into the site's build at `at`                                                                              |
| `options.ts`          | `optionsProblem(options)`: what's wrong with them, as a sentence, or nothing                                                                                                                                                   |
| `studioEntry.ts`      | `studioEntryConfig`: the studio entry's own Vite build, one ES module and its stylesheet, the app's aliases but those of a shared module, the paths it writes from the app's folder wherever it's run                          |
| `devInstall.ts`       | `devInstall`: the studio entry built in watch mode into a folder, `app.json` written after each build                                                                                                                          |
| `serveFolder.ts`      | `serveFolder(at, folder)`: that folder served at `at` as a static host would, to any origin, never cached                                                                                                                      |
| `readShared.ts`       | `readShared(root, alias)`: the modules a page shares and its key (`@curlytail/core/shared`), read through a Vite of its own, closed once read                                                                                  |
| `sharedModules.ts`    | `sharedModules(shared)`, the plugin leaving each shared module out of the bundle, then making its imports lookups on the page with `lookupsOnThePage`                                                                          |
| `lookupsOnThePage.ts` | `lookupsOnThePage(code, shared)`: a built chunk's imports of a shared module, each `await globalThis.__curlytail.load(id)` and the names the bundler wrote for it; one the page's copy lacks throws a sentence where it's used |
| `writeAppJson.ts`     | `writeAppJson(folder, { id, name, preview })`: `{ format, id, name, version, files }`, `files` every file in the install, `version` a hash of them, so the same files are the same version                                     |
