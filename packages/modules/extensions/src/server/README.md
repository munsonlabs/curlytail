# extensions/src/server

The module's server part, typed by the little of the server it reads (`../types/`), so it imports no host.

| File               | What it is                                                                                                           |
| ------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `extensionList.ts` | `extensionList(store)`: a library's list of extensions, and the files each keeps                                     |
| `fingerprint.ts`   | `fingerprint(files)`: each path and what's in it, hashed and cut short, so the same build is the same copy           |
| `routes.ts`        | `extensionsRoutes(router, { fetch, onThisMachine })`, its routes; `extensionsPublished(router)`, a kept copy's files |
| `fetchedZip.ts`    | `fetchedZip`, a zip's bytes from its address or why not; `fetchZipFrom`, the default fetch                           |

**`extensionList.ts`** keeps a library's list. It keeps a build's files as a copy beside what the library publishes, a
dev link, and a copy's blocks. It takes one off, and makes a release's copies the list again. A copy no list or release
names is pruned.

**`routes.ts`.** The routes are under `/api/extensions/`. A kept copy's files are under `/published/`, kept for good.

**`fetchedZip.ts`.** `fetchZipFrom` fetches only from an extension's address. It never fetches from a private host,
unless the module's `onThisMachine` option says the studio's server runs here.
