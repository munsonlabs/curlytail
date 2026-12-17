# extensions/src/server

The module's server part, typed by the little of the server it reads (`../types/`), so it imports no host.

| File                | What it is                                                                                                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `extensionFiles.ts` | `extensionFiles(store)`: a library's list, a build's files kept as a copy beside what it publishes, a dev link, a copy's blocks, one taken off, a release's copies made the list again; a copy no list or release names pruned |
| `fingerprint.ts`    | `fingerprint(files)`: each path and what's in it, hashed and cut short, so the same build is the same copy                                                                                                                     |
| `routes.ts`         | `extensionsRoutes(router, { fetch })`, its routes under `/api/extensions/`; `extensionsPublished(router)`, a kept copy's files under `/published/`, kept for good                                                              |
| `fetchedZip.ts`     | `fetchedZip`, a zip's bytes from its address or why not; `fetchZipFrom`, the default fetch: only an extension's address, never a private host unless the studio's on this machine                                              |
