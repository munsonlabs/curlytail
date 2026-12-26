# sdk/src/command

The `./command` entry and the `curlytail` command (`bin/curlytail.js`), Node's alone: a kit described, its samples,
widget files checked or brought up, and a studio's libraries copied to another or backed up and restored. For a user:
[The command](https://curlytail-docs.pages.dev/sdk/features/command).

| File              | What it is                                                                               |
| ----------------- | ---------------------------------------------------------------------------------------- |
| `index.ts`        | `run(argv, { cwd, out, err, fetch, env, colour })`, the command, answering its exit code |
| `kit.ts`          | `withKit({ cwd, kit, config }, use)`, the kit loaded through the app's own Vite          |
| `widgetFiles.ts`  | A widget file read, and written back in the same shape; `admitFile`                      |
| `widgets.ts`      | `validate` and `migrate`, over widget files                                              |
| `import.ts`       | `importLibraries(from, to, { log })`, one studio's libraries restored to another         |
| `kept.ts`         | `readKept` and `saveKept`, what a library or webview keeps while it's edited             |
| `uploads.ts`      | `readUploads` and `addUploads`, a library's images and fonts with their bytes            |
| `libraryFiles.ts` | `libraryAsFiles` and `librariesIn`, a library as a backup's files and back               |
| `backups.ts`      | `readLibraries`, `backUpLibraries` and `restoreLibraries`: a studio's libraries          |
| `backupFolder.ts` | A backup's folder written with `manifest.json`, and read back checked against it         |
| `studios.ts`      | `curlytail import`, `curlytail backup` and `curlytail restore`                           |
| `help.ts`         | What `curlytail --help` prints, and `curlytail <command> --help`                         |
| `mistyped.ts`     | `Mistyped`, what a person or a file got wrong                                            |

## Changing it

- A mistake is a sentence and exit code 1, never a stack. What it prints goes to `out` and `err`.
- The help is in colour only when it goes to a terminal that shows colour, never piped or with `NO_COLOR`. Its mark is
  `buildtools/brand/marks/curlytail.svg`, copied as the deploy command draws it, since a package can't import
  `buildtools/`.
- **The kit goes through the app's own Vite** (`kit.ts`), not an `import`, as its `.vue` blocks, CSS and aliases need
  the plugins the app builds with. Vite is the app's, found from its folder, never the sdk's. The server watches
  nothing, so the app's `curlytail()` plugin keeps no install for it, and it closes once it's used.
- `admitFile` takes each widget in as a studio does, with the components of every file named (`widgetsOfFiles`) as its
  library, and a file is written back in the same shape it was read.
- `import.ts` is a backup of one studio restored to the other, leaving a library the new studio has, or has in its
  trash, as it is. Images and fonts are uploaded again from what's published, the same bytes as the same file.
- Each studio's client has its own login, never an argument: `CURLYTAIL_FROM_*` and `CURLYTAIL_TO_*` for `import`,
  `CURLYTAIL_*` for `backup` and `restore`.
- A backup holds the libraries its client is shared with, each with `access.json`, and refuses a path the studio names
  outside its folder. It goes only into a new or empty folder, checked before anything is read.
- Restore reads only the files `manifest.json` names, each inside the folder. It checks every file's hash before it
  reads a library from them, and writes nothing until all match. It refuses a library in the studio's trash, and
  one it has unless `--overwrite`, and then says each part it replaces. A library's sharing is written
  last, as it may leave the client out.
- In the repo, `bin/curlytail.js` runs this from source through Vite. Installed, it runs `dist/command.mjs`.
