# studio/src/config

What the studio reads as it starts, on its own address, so one build runs anywhere it's served.

| File              | What it is                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------ |
| `studioConfig.ts` | `readStudioConfig()`, the studio's `/studio.json`: its API's address and the provider it signs in with |

`readStudioConfig()` fetches `/studio.json` from the page's own origin, `no-cache`. It answers `{ config: { api, oidc } }`
or `{ problem }`, a `[curlytail]` sentence. The page's own address never changes it.

- With no file there (a 404), `api` is the page's own origin and nobody signs in.
- An `api` or `oidc.issuer` that isn't `https://` (but `http://localhost` and `http://127.0.0.1`) is refused.
- So is a file that isn't the shape.
