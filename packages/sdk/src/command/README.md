# sdk/src/command

The `./command` entry and the `curlytail` command (`bin/curlytail.js`), run in an app's folder: its kit described, its
samples printed, widget files checked or brought up to the version a studio writes. It's Node's alone.

| File             | What it is                                                                                                                                                                                                                                                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `index.ts`       | `run(argv, { cwd, out, err, fetch })`: the command, what it prints sent to `out` and `err`, its exit code answered; a mistake is a sentence and 1, never a stack                                                                                                                                                               |
| `kit.ts`         | `withKit({ cwd, kit, config }, use)`: the kit loaded through a Vite server of the app's own Vite and config, closed once used: `--kit`, else the studio entry the app's `curlytail()` plugin names (`api.studioEntry()`), else `src/kit.ts`, `src/kit/index.ts` or `src/studio.ts`; a module's `kit`, its default, or an app's |
| `widgetFiles.ts` | A widget file read (one widget, a list, or a library's `{ widgets }`) and written back in the same shape; `admitFile`, each widget taken in as a studio takes it, beside the rest of its file                                                                                                                                  |
| `widgets.ts`     | `validate`, each problem as a line and each icon the set hasn't got as advice, 1 on any error; `migrate`, each file brought up and written back when it changed, saying what did                                                                                                                                               |
| `usage.ts`       | What `curlytail` alone prints                                                                                                                                                                                                                                                                                                  |
| `mistyped.ts`    | `Mistyped`, what a person or a file got wrong                                                                                                                                                                                                                                                                                  |

The kit goes through the app's own Vite, not an `import`: its `.vue` blocks, its CSS and its aliases need the plugins
the app builds with. The server watches nothing, so the app's `curlytail()` plugin keeps no install for it. Vite is the
app's, found from its folder, never one of the sdk's. In the repo, `bin/curlytail.js` runs this from source through
Vite, every package read from source; installed, from `dist/command.mjs`.
