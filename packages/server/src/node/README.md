# server/src/node

The `./node` entry: the server in Node, and nothing of Node anywhere else in the package.

| File             | What it is                                                                                                                                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `middleware.ts`  | `toNodeMiddleware`, the handler as `(req, res, next)`: its paths answered, any other passed to `next()`                                                                                                       |
| `requests.ts`    | Node's request as a `fetch` one, at the address its Host names, and a `fetch` answer sent back through Node's                                                                                                 |
| `devServer.ts`   | `curlytailServer({ folder, auth, origins, modules })`, a Vite plugin running the middleware in the dev server over `fileStorage`, `localOnly` its auth unless it's given another, with the modules it's given |
| `fileStorage.ts` | `fileStorage`, the Storage as files in a folder, made at the first write; a key is a path in it                                                                                                               |
