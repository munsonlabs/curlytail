# @curlytail/server

The studio's server: its API and what's published, behind its auth, on any host.

It knows no host. Where it runs gives it, for each request, a **Storage** (where what's published is kept) and the
studio's page, and it's given an **auth** (whether a request may in); `./cloudflare` is the first host, Cloudflare Pages
over R2, behind Cloudflare Access. Started in phase 0 as the deployed studio's stand-in: the tickets grow it into the
whole server, with the libraries' routes, each module's, and Node.

## Entries

| Entry          | What it is                                                                                                 |
| -------------- | ---------------------------------------------------------------------------------------------------------- |
| `.`            | `createHandler({ auth, origins })`, the server's routes as a `fetch` handler; `ServerError`; knows no host |
| `./cloudflare` | `cloudflarePages()`, the server as a Pages Function over R2 behind Access; `cloudflareAccess`; `r2Storage` |

## The handler

`createHandler({ auth, origins })` builds the routes once and answers with a handler, its `fetch` and `routes`:

- `fetch(request, { storage, env })` answers a request with that request's Storage (a Worker makes one per request), or
  `undefined` when the path isn't the server's (`/api/` and `/published/`), for whatever serves the rest: the page.
- `/published/` is open: any site may read it (CORS `*`). `/api/` needs `auth`, and answers CORS only to a request from
  one of the studio's own `origins`; a preflight from another gets nothing it may do.
- A route that throws a `ServerError(message, status)` answers that status with `{ error: message }`; any other error
  is logged and answers 500 with a sentence, never its stack.
- `routes()` lists each `{ method, path }` as registered, a path ending in `*` taking anything under it.
- Called itself, `handler(request, { storage, env, page })` answers every request: the server's paths as `fetch` does,
  anything else with the host's `page`, as `cloudflarePages` does.

`apps/studio` runs it: its `functions/[[path]].ts` is `export const onRequest = cloudflarePages()`, and its
`public/_routes.json` sends the Function only `/api/*` and `/published/*`, the page served as static files.
