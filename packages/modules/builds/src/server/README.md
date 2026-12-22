# builds/src/server

The module's server part, typed by the little of the server it reads (`../types/`), so it imports no host.

| File             | What it is                                                                            |
| ---------------- | ------------------------------------------------------------------------------------- |
| `libraryApps.ts` | `libraryApps(store, read, sharing)`: each library's apps, kept, named and read        |
| `routes.ts`      | `buildsRoutes(router, { read, sharing, suggested })`: the module's routes             |
| `web.ts`         | `webReader(fetch, onThisMachine)`: an address's JSON, or a file's text, in 10 seconds |

- Each library's apps are kept in its own `apps.json`. A webview's library has its library's.
- What's listed across libraries is only those the person may see, by the server's `sharing` (`sharingIn(modules)`
  throws a `[curlytail]` sentence when there's none).
- `web.ts` gives an address's JSON, or a `ServerError` saying what it answered, each read given 10 seconds. With no
  `fetch` of the host's own, it reads only a public host, each redirect too, unless `onThisMachine`.
