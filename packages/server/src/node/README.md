# server/src/node

The `./node` entry: the server in Node, and nothing of Node anywhere else in the package.

| File             | What it is                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------------- |
| `middleware.ts`  | `toNodeMiddleware`, the handler as `(req, res, next)`; any other path goes to `next()`          |
| `thisMachine.ts` | `claimsThisMachine`, a request from elsewhere naming this machine, which the middleware refuses |
| `requests.ts`    | Node's request as a `fetch` one, and a `fetch` answer sent back through Node's                  |
| `devServer.ts`   | `curlytailServer(…)`, a Vite plugin running the middleware in the dev server                    |
| `serveApi.ts`    | `serveApi(…)`, an HTTP server answering the API and what's published                            |
| `published.ts`   | `leanWhenPublished`, what's published tagged and gzipped                                        |
| `fileStorage.ts` | `fileStorage`, the Storage as files in a folder, made at the first write                        |
| `fileLock.ts`    | `fileLock`, the folder's `lock`: a file made only where there's none                            |

**`requests.ts`.** The request is at the address its Host names. Its body is read only as the handler reads it, and the
connection closes when a body was left unread. An answer is sent a piece at a time as it's made, so a streamed one (the
AI's) is heard as it goes, and it stops when the client goes.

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

**`fileLock.ts`.** `lock(key)` makes the key's file only where there's none (`wx`), saying who holds it, so changes take
turns across every process sharing the folder. The store's, `.change-lock`, is at the folder's top, where no library's
files are. Its timings are `../storage/lease.ts`'s:

- its time is renewed while it's held, and one not renewed for a minute is a crashed holder's, taken over;
- a stale one is moved aside before it's removed, so of two taking over at once only one does, and a new holder's
  lock moved by mistake is put back;
- it's let go only while it's still this holder's, and a wait of a minute is given up with a 503.
