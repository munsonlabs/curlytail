# builds/src/vite

The `./vite` entry: an app installed beside its pages as it's built, and nothing of Node anywhere else in the package.

| File               | What it is                                                                                                                                                                                                                                |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `installApp.ts`    | `installApp({ id, name, entry, alias, at })`, the Vite plugin: once the app's built, builds its studio entry into `dist/curlytail/studio/`, `index.js` and `style.css`, then writes `app.json`                                            |
| `sharedModules.ts` | `readShared(config)`, the modules a page shares (`@curlytail/core/shared`) and each one's names, read through Vite; `sharedModules(shared)`, the plugin making each import of one a lookup on the page, `globalThis.__curlytail.load(id)` |
| `writeAppJson.ts`  | `writeAppJson(folder, { id, name })`: `{ format, id, name, version, files }`, `files` every file in the install, `version` a hash of them, so the same files are the same version                                                         |
