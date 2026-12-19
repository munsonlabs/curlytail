<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/packages/main/docs/public/brand/marks/labs.svg" width="176" height="176" alt="Munson Labs Tokengate">

# @munsonlabs/tokengate

</div>

Tokens from any standard OIDC provider, by settings alone: one checked against the issuer that signed it, and one got
by client credentials. It speaks only the standards (discovery, JWKS, OAuth's client credentials), so swapping one
provider for another is a change of settings, never of code. It runs wherever `fetch` and Web Crypto do: Node, a
Worker, a browser. It knows nothing of what the token lets in.

```ts
import { clientCredentials, tokenChecker } from '@munsonlabs/tokengate'

const check = tokenChecker({ issuer: 'https://auth.example.com', audience: 'https://api.example.com' })
const { claims, problem } = await check(bearerToken)

const token = clientCredentials({ issuer: 'https://auth.example.com', clientId, clientSecret, audience: 'https://api.example.com' })
const { token: accessToken, problem: why } = await token()
```

| Export                                 | Does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tokenChecker(options)`                | A function answering a JWT's `{ claims }`, or `{ problem }`, a sentence, when it isn't let in. Its keys are found through `<issuer>/.well-known/openid-configuration` (read once, again only after it failed) and its `jwks_uri` (kept, and read again for a key it hasn't got, no more than every 30 seconds). It checks the signature (by a key pair only), the issuer (the configuration's, which must be the one asked of), the expiry and `nbf` (within `clockTolerance`, 60 seconds), and the `audience`; or, given a `clientId` instead, for a provider whose tokens carry no audience, that it was given to that client (`client_id` or `azp`). |
| `clientCredentials(options)`           | A function answering `{ token }` from the issuer's token endpoint (found the same way) for `clientId` and `clientSecret`, or `{ problem }`; kept until `earlyBy` (60) seconds before it runs out, and asked once for many at once. Its secret goes in the header, or in the form where the issuer takes it only there. An `audience` is sent as RFC 8707's `resource`, or as `audienceParameter` for a provider that names it otherwise; a `scope` as it is.                                                                                                                                                                                            |
| `standInIssuer(options)` (`./standin`) | An issuer in memory, for tests: its configuration, keys and token endpoint answered by its `fetch`, nothing sent over a network. `sign(claims, { issuer, expiresIn, stranger, keyId })` signs a token as it, or with a key it never published; `client(id, secret)` is a client it gives tokens to by client credentials; `approve(authorizeAddress, claims)` is its sign-in page, answering where it sends the browser back, with a code its token endpoint takes once, with the PKCE verifier; `asked`, what was asked of it.                                                                                                                         |

Each takes `fetch`, the global one unless it's given another. A checker or credentials made without what they need (an
issuer; an audience or a client; a client's id and secret) is a programmer's mistake, and throws; anything a token, an
issuer or its answer can get wrong is a `problem`, never thrown. `src/` is `discover.ts`, an issuer's configuration read
and kept, and an export a file.
