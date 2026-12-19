# studio/src/config

What the studio reads as it starts, on its own address, so one build runs anywhere it's served.

| File              | What it is                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `studioConfig.ts` | `readStudioConfig()`: `/studio.json` on the page's own origin, fetched `no-cache`, as `{ config: { api, oidc } }` or `{ problem }`, a `[curlytail]` sentence: none there (a 404) is its own origin as `api` and nobody signed in; an `api` or `oidc.issuer` not `https://` (but `http://localhost` and `http://127.0.0.1`), or a file that isn't the shape, is refused. The page's own address never changes it |
