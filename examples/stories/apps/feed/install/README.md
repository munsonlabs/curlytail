# feed/install

The kit installed beside the feed as it's built: what a studio loads to edit the feed's widgets with the feed's own kit.
A first slice of what the builds module (`packages/modules/builds`) will do for any app (#113); until it's there, it lives with the app it
installs.

| File               | What it is                                                                                                                                                                                                                                                                                      |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `installApp.ts`    | `installApp({ id, name, entry, alias })`, the Vite plugin: once the feed's built, builds the kit's studio entry into `dist/curlytail/studio/`, `index.js` and `style.css`, then writes `app.json`                                                                                               |
| `sharedModules.ts` | `sharedModules()`, the plugin that leaves Vue and Curlytail out of that build: each import of one (`SHARED_MODULES`, `@curlytail/core/shared`) is a lookup on the page that loads the entry, `globalThis.__curlytail.load(id)`, by each name the module had as it was built (read through Vite) |
| `appJson.ts`       | `writeAppJson(folder, { id, name })`: `{ format, id, name, version, files }`, `files` every file in the install, `version` a hash of them, so the same files are the same version                                                                                                               |
