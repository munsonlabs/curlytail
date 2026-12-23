# server/src

`index.ts` is the main entry, and knows no host. `handler.ts` builds the routes once, and answers a request on one of
its paths (`paths.ts`, from the sdk's `PATHS`).

- **Routes.** `router.ts` registers each route by method and path, with `:name` a part filled in (the sdk's
  `matchPath`). `routes/` says what each answers, over the store kept for the request's Storage.
- **Paths.** `/published/` and where to sign in are open, to any site. `/api/` and `/mcp` answer only once its auth
  lets the request in, and CORS only to the studio's `origins` (`cors.ts`). Any other path gets nothing.
- **Bodies.** A body is read only up to `bodyLimit` (10 MB, by `wire/`), and one over it is answered 413 before any
  route reads it. A `POST` that doesn't say it's JSON is answered 415, so another site's form can't change anything.
- **Errors.** A thrown `ServerError` (the sdk's, `@curlytail/sdk/server`) answers its status. Anything else is logged
  and answers 500 (`answers.ts`, with the answers every route shares).
- **What a host gives.** `types/` names it: a **Storage** (`storage/`) and an **auth**.

| Folder        | What it holds                                                                            |
| ------------- | ---------------------------------------------------------------------------------------- |
| `storage/`    | `s3Storage`, a Storage on any host, and what every Storage shares                        |
| `store/`      | `createStore(storage)`: the libraries and what each keeps, changed one at a time         |
| `modules/`    | Each module's server part mounted: its name, services, routes and what it publishes      |
| `routes/`     | What each route answers, a file for each part of the API                                 |
| `auth/`       | The auths that work on any host (`oidc`, `localOnly`, `anyOf`), and the roles            |
| `access/`     | What a request let in may do, and each route's least role checked                        |
| `mcp/`        | `/mcp`, each module's tools for an agent, and where a client signs in                    |
| `problems/`   | What's wrong with what a request sends, as a sentence a route answers 400 with           |
| `wire/`       | What goes over the wire kept lean: a body read within a limit, an answer tagged, gzipped |
| `cache/`      | `throughCache`: an answer through the edge's cache, its last good one kept               |
| `types/`      | What a host gives the handler, and what the handler answers with                         |
| `node/`       | The `./node` entry, everything Node                                                      |
| `cloudflare/` | The `./cloudflare` entry, everything Cloudflare                                          |

Another host is a folder beside `node/` and `cloudflare/`, its own entry. It gives the handler its Storage and auth, and
answers a 404 where the handler answers nothing. A Storage that works on any host goes in `storage/`.
