# local

Serving the answers to a web page from this machine.

- `jsonRoutes.ts` makes routes a Hono app, each a JSON POST to a handler's JSON answer, streaming its progress to a
  request that asks for it (`../stream.ts`); `jsonMiddleware` is the same as Node middleware.
- `serveLocal.ts` serves such an app on 127.0.0.1 only, behind a token and a list of allowed sites.
- `tunnel.ts` makes `serveLocal`'s address reachable from the internet through a Cloudflare quick tunnel.
