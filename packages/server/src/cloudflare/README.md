# server/src/cloudflare

The `./cloudflare` entry: the server on Cloudflare, and nothing of Cloudflare anywhere else in the package.

| File       | What it is                                                          |
| ---------- | ------------------------------------------------------------------- |
| `index.ts` | `cloudflareWorker(…)`, the server as a Worker over R2 (`{ fetch }`) |
| `r2.ts`    | `r2Storage`, the Storage on an R2 bucket bound to the Worker        |

**`index.ts`.** `cloudflareWorker({ auth, bucket, folder, origins, modules, edgeCache, bodyLimit })`:

- lets in its OIDC provider's tokens (`oidcFromEnv()`), or, with `LET_IN_THIS_MACHINE=true` as `wrangler dev` sets it,
  what's addressed to this machine;
- takes its CORS origins from `STUDIO_ORIGINS`, and its bucket's folder from `STUDIO_FOLDER`, unless told otherwise;
- answers with the handler's answer, or a 404 in a sentence for what isn't the server's;
- makes its routes and modules once an isolate, and a store for each request;
- hands each route the Worker's `waitUntil`, so what it starts can finish once the client has gone;
- answers a `GET` under `/published/` through the edge's cache (`edgeCache()`, `caches.default` where there is one).
  When the bucket fails, it serves the last good answer (`throughCache`).

**`r2.ts`.** A key is an object's. A preview's storage is kept to `studios/<folder>/` by `inFolder`. `lock(key)` is
`../storage/lease.ts`'s, over R2's conditional writes (`onlyIf`).
