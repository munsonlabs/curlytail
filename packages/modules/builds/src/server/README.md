# builds/src/server

The module's server part, typed by the little of the server it reads (`../types/`), so it imports no host.

| File             | What it is                                                                                                                                                                                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `libraryApps.ts` | `libraryApps(store, read)`: each library's apps in its own `apps.json` (a webview's its library's), every library's, named (`setApps`), and what's installed at one now (`installed`), read from its address; `kitAt(read, app)`, what a build's kit can draw |
| `routes.ts`      | `buildsRoutes(router, { read, suggested })`: every library's apps with the suggestion, one library's with what's installed at each, and naming them                                                                                                           |
| `web.ts`         | `webReader(fetch)`: an address's JSON, or a `ServerError` saying what it answered, and a file's text, or nothing; each given 10 seconds                                                                                                                       |
