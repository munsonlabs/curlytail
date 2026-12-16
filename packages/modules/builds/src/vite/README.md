# builds/src/vite

The `./vite` entry: an app installed beside its pages, and nothing of Node anywhere else in the package.

| File               | What it is                                                                                                                                                                                                                                |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `curlytail.ts`     | `curlytail(options)`, the plugin: in `vite dev` serves the install and runs `devInstall`; in `vite build` writes it into the site's build at `at`                                                                                         |
| `options.ts`       | `optionsProblem(options)`: what's wrong with them, as a sentence, or nothing                                                                                                                                                              |
| `studioEntry.ts`   | `studioEntryConfig`: the studio entry's own Vite build, one ES module and its stylesheet, the app's aliases but those of a shared module                                                                                                  |
| `devInstall.ts`    | `devInstall`: the studio entry built in watch mode into a folder, `app.json` written after each build                                                                                                                                     |
| `serveFolder.ts`   | `serveFolder(at, folder)`: that folder served at `at` as a static host would, to any origin, never cached                                                                                                                                 |
| `sharedModules.ts` | `readShared(config)`, the modules a page shares (`@curlytail/core/shared`) and each one's names, read through Vite; `sharedModules(shared)`, the plugin making each import of one a lookup on the page, `globalThis.__curlytail.load(id)` |
| `writeAppJson.ts`  | `writeAppJson(folder, { id, name, preview })`: `{ format, id, name, version, files }`, `files` every file in the install, `version` a hash of them, so the same files are the same version                                                |
