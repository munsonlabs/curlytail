# sdk/src/command

The `./command` entry and the `curlytail` command (`bin/curlytail.js`), Node's alone: a kit described, its samples,
widget files checked or brought up, and one studio's libraries copied to another. For a user:
[The command](https://curlytail-docs.pages.dev/sdk/features/command).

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

## Changing it

- A mistake is a sentence and exit code 1, never a stack. What it prints goes to `out` and `err`.
- **The kit goes through the app's own Vite** (`kit.ts`), not an `import`, as its `.vue` blocks, CSS and aliases need
  the plugins the app builds with. Vite is the app's, found from its folder, never the sdk's. The server watches
  nothing, so the app's `curlytail()` plugin keeps no install for it, and it closes once it's used.
- `admitFile` takes each widget in as a studio does, with the components of every file named (`libraryOf`) as its
  library, and a file is written back in the same shape it was read.
- `import.ts` leaves a library the new studio has already as it is. Images and fonts are uploaded again from what's
  published, the same bytes as the same file.
- Each studio's client has its own login (`CURLYTAIL_FROM_*`, `CURLYTAIL_TO_*`), never an argument.
- In the repo, `bin/curlytail.js` runs this from source through Vite. Installed, it runs `dist/command.mjs`.
