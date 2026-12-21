# sdk/src/command

The `./command` entry and the `curlytail` command (`bin/curlytail.js`). Run in an app's folder, it describes the kit,
prints its samples, and checks widget files or brings them up to the version a studio writes. Run from anywhere, it
copies one studio's libraries to another. It's Node's alone.

| File             | What it is                                                                       |
| ---------------- | -------------------------------------------------------------------------------- |
| `index.ts`       | `run(argv, { cwd, out, err, fetch, env })`, the command, answering its exit code |
| `kit.ts`         | `withKit({ cwd, kit, config }, use)`, the kit loaded through the app's own Vite  |
| `widgetFiles.ts` | A widget file read, and written back in the same shape; `admitFile`              |
| `widgets.ts`     | `validate` and `migrate`, over widget files                                      |
| `import.ts`      | `importLibraries(from, to, { log })`, one studio's libraries copied to another   |
| `studios.ts`     | `importStudio`, `curlytail import <from> <to>`                                   |
| `usage.ts`       | What `curlytail` alone prints                                                    |
| `mistyped.ts`    | `Mistyped`, what a person or a file got wrong                                    |

**`index.ts`.** What it prints goes to `out` and `err`. A mistake is a sentence and exit code 1, never a stack.

**`kit.ts`.** A Vite server of the app's own Vite and config loads the kit, and closes once it's used. It finds the kit
at, in order:

- `--kit`;
- the studio entry the app's `curlytail()` plugin names (`api.studioEntry()`);
- `src/kit.ts`, `src/kit/index.ts` or `src/studio.ts`;
- run in a kit's own package, the entry its `package.json` exports as `.` (its `curlytail-source` or `source` first).

What it takes from that module is its `kit`, its default, or an app's.

**`widgetFiles.ts`.** A file is one widget, a list, or a library's `{ widgets }`. `admitFile` takes each widget in as a
studio takes it, beside the rest of its file.

**`widgets.ts`.** `validate` says each problem as a line, and each icon the set hasn't got as advice. It ends with 1 on
any error. `migrate` brings each file up, and writes it back when it changed, saying what did.

**`import.ts`.** Given both studios' clients, it makes each library the new one hasn't got. Then it copies:

- what the library keeps while it's edited (drafts, layouts, look, icons, samples);
- its images and fonts, uploaded again from what's published (the same bytes, the same file);
- each webview the summary names (`parts`).

A library the new studio has already is left as it is.

**`studios.ts`.** Each studio's client has its own login (`CURLYTAIL_FROM_*`, `CURLYTAIL_TO_*`). It says what was
copied, a library a line, then what isn't: releases, where each library's app is installed, and what other modules keep.

The kit goes through the app's own Vite, not an `import`, as its `.vue` blocks, its CSS and its aliases need the plugins
the app builds with. The server watches nothing, so the app's `curlytail()` plugin keeps no install for it. Vite is the
app's, found from its folder, never one of the sdk's. In the repo, `bin/curlytail.js` runs this from source through
Vite, with every package read from source. Installed, it runs `dist/command.mjs`.
