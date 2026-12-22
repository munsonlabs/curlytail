# server/src/node

The `./node` entry: the server in Node, and nothing of Node anywhere else in the package.

| File             | What it is                                                                             |
| ---------------- | -------------------------------------------------------------------------------------- |
| `middleware.ts`  | `toNodeMiddleware`, the handler as `(req, res, next)`; any other path goes to `next()` |
| `requests.ts`    | Node's request as a `fetch` one, and a `fetch` answer sent back through Node's         |
| `devServer.ts`   | `curlytailServer(…)`, a Vite plugin running the middleware in the dev server           |
| `serveApi.ts`    | `serveApi(…)`, an HTTP server answering the API and what's published                   |
| `published.ts`   | `leanWhenPublished`, what's published tagged and gzipped                               |
| `fileStorage.ts` | `fileStorage`, the Storage as files in a folder, made at the first write               |

**`requests.ts`.** The request is at the address its Host names. Its body is read only as the handler reads it, and the
connection closes when a body was left unread.

**`devServer.ts`.** `curlytailServer({ folder, auth, origins, modules, bodyLimit, env })` runs over `fileStorage`, with
the modules it's given. Its auth is `localOnly` unless it's given another, and its settings are `env`, the process's.

**`serveApi.ts`.** `serveApi({ storage, port, host, auth, origins, modules, env, bodyLimit })` answers through
`toNodeMiddleware`, and anything else with a 404 in a sentence. It needs an auth, and throws a `[curlytail]` sentence
when it's missing. It answers with its `url` and `close()`.

**`published.ts`.** `toNodeMiddleware`, and so `serveApi`, answers what's published this way. It's tagged (`withETag`), so
a reader asking again for one unchanged gets a 304. It's gzipped (`gzipped`) for a reader that takes gzip. Both are
`../wire/`'s.

**`fileStorage.ts`.** A key is a path in the folder. A file is written beside its place and renamed into it, so a
crash mid-write leaves the one before; a list skips one half written.
