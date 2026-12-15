# @curlytail/server

The studio's server: its API and what's published, behind its auth, on any host.

It knows no host. Where it runs gives it, for each request, a **Storage** (where what's published is kept) and the
studio's page, and it's given an **auth** (whether a request may in); `./cloudflare` is the first host, Cloudflare Pages
over R2, behind Cloudflare Access. Started in phase 0 as the deployed studio's stand-in: the tickets grow it into the
whole server, with the libraries' routes, each module's, and Node.

## Entries

| Entry          | What it is                                                                                                 |
| -------------- | ---------------------------------------------------------------------------------------------------------- |
| `.`            | `createHandler({ auth })`, answering each request given its storage and page; knows no host                |
| `./cloudflare` | `cloudflarePages()`, the server as a Pages Function over R2 behind Access; `cloudflareAccess`; `r2Storage` |

`apps/studio` runs it: its `functions/[[path]].ts` is `export const onRequest = cloudflarePages()`, and its
`public/_routes.json` sends the Function only `/api/*` and `/published/*`, the page served as static files.
