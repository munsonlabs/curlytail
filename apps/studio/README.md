# apps/studio

The studio as it's deployed: its page (`index.html`, `src/`), built to static files, and its server,
[`@curlytail/server`](../../packages/server), which answers only `/api/*` and `/published/*`, locked to its editors,
with `/published/` left open for apps to read what's published. Today it runs on Cloudflare Pages, at
`curlytail.pages.dev`: the page as the static files Pages serves, the server a Function over an R2 bucket, all behind
Cloudflare Access. It's small on purpose, and goes the whole way already: the page publishes a sample, and anyone can
read it back from `/published/`, as an app will. It's deployed from the start, and the tickets grow each part into the
whole studio, `@curlytail/studio` with its modules, and the whole server.

This app is the page and the glue: the server is the package's, and the page only ever asks its API, so the page moves
to any static host as it is, and the server to any host the package runs on.

| File                    | What it is                                                                                                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `index.html`, `src/`    | The studio's page, in Vue (`App.vue`): whether its server and storage answer, and **Publish a sample** (`sample.json`); what it asks the server is `src/server.js` |
| `functions/[[path]].ts` | Where Pages looks for the server: `cloudflarePages()` from `@curlytail/server/cloudflare`                                                                          |
| `public/_routes.json`   | Which paths Pages sends the server: `/api/*` and `/published/*`; every other is a static file                                                                      |

## Running it

```bash
npm run dev          # the page alone, on 5197: the API needs the Function
npm run cloudflare   # the page and the Function, as Pages runs them (wrangler pages dev, with a local R2), on 8788
npm test             # the page (the server's own tests are the package's)
```

Locally there's no Access in front, so `npm run cloudflare` shows the page, as static files, but lets nobody into
the API (a 403): that's the lock working. `/published/` answers as it will for apps. Its R2 is kept in `.wrangler/`, which git ignores.
