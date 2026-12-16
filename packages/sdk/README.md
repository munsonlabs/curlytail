# @curlytail/sdk

Curlytail without a screen: the server's paths and what its routes answer with, then its client, checking a kit or a
widget, and the `curlytail` command.

It's part of the foundation: it knows the server's own paths, never a module's. Nothing in it imports Vue, and nothing
in `./api` or `./server` imports anything at all, so a browser, Node or a Worker runs them alike.

## Entries

| Entry      | What it is                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`        | Empty until its tickets.                                                                                                                                                                                                                                                                                                                                                                                                            |
| `./api`    | The server's own paths, each written once (`PATHS`; `fill(path, params)`, its parts filled in and encoded; `apiPaths`, a function each), `API_BASE`, `LIBRARIES_BASE`, `SETTINGS_PATH`, `PUBLISHED_BASE`, channels' files, a library's parts (`news.player`), samples, fonts, images, an app's page (`pageAt`), what the studio and a framed page say to each other, and `SERVER_ROUTES`: each route the server registers, as data. |
| `./server` | What the server and each module's server part answer a request with: `ServerError` (the API answers its status), `bodyOf(request)` (its JSON body, a 400 in a sentence when it isn't), `libraryOf(context)` and `knownLibrary(context)`, the library a route is about or a 404 naming it.                                                                                                                                           |
