# builds/src/server

The module's server part, typed by the little of the server it reads (`../types/`), so it imports no host.

| File             | What it is                                                                     |
| ---------------- | ------------------------------------------------------------------------------ |
| `libraryApps.ts` | `libraryApps(store, read, sharing)`: each library's apps, kept, named and read |
| `routes.ts`      | `buildsRoutes(router, { read, sharing, suggested })`: the module's routes      |
| `web.ts`         | `webReader(fetch)`: an address's JSON, or a file's text, each given 10 seconds |

**`libraryApps.ts`** keeps each library's apps in its own `apps.json`. A webview's library has its library's.

- It lists every library's apps the person may see (by `sharing`), and names a library's (`setApps`).
- `installed` reads what's installed at an app now, from its address.
- `running` gives the libraries running a build, by its address or its app's id.
- `kitAt(read, app)` is what a build's kit can draw.
- `sharingIn(modules)` finds the host's `sharing` service, or throws a `[curlytail]` sentence.

**`routes.ts`** answers every library's apps the person may see, with the suggestion. It answers one library's with
what's installed at each, and it names them.

**`web.ts`.** An address's JSON comes back, or a `ServerError` saying what it answered. A file's text comes back, or
nothing.
