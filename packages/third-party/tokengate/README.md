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

| Export                                 | What it is                                                                                 |
| -------------------------------------- | ------------------------------------------------------------------------------------------ |
| `tokenChecker(options)`                | A function that checks a JWT, answering its `{ claims }` or a `{ problem }`                |
| `clientCredentials(options)`           | A function that gets a token by client credentials, answering `{ token }` or `{ problem }` |
| `standInIssuer(options)` (`./standin`) | An issuer in memory, for tests, that sends nothing over a network                          |

**`tokenChecker`** answers a sentence in `problem` when a token isn't let in.

- Its keys are found through `<issuer>/.well-known/openid-configuration` and that configuration's `jwks_uri`. The
  configuration is read once, and again only after reading it failed. The keys are kept, and read again for a key it
  hasn't got, no more than every 30 seconds.
- It checks the signature (by a key pair only) and the issuer, which is the configuration's and must be the one asked
  of.
- It checks the expiry and `nbf`, within a minute of the issuer's clock.
- It checks the `audience`. Given a `clientId` instead, for a provider whose tokens carry no audience, it checks that the
  token was given to that client (`client_id` or `azp`).

**`clientCredentials`** asks the issuer's token endpoint, found the same way, for a token for `clientId` and
`clientSecret`.

- The token is kept until `earlyBy` (60) seconds before it runs out, and many asking at once share one request.
- The secret goes in the header, or in the form where the issuer takes it only there.
- An `audience` is sent as RFC 8707's `resource`, or as `audienceParameter` for a provider that names it otherwise. A
  `scope` is sent as it is.

**`standInIssuer`** answers its configuration, keys, token endpoint and sign-in page through its own `fetch`. A server
answering with that `fetch` makes it a provider on this machine, for a page to sign in with.

- `sign(claims, { issuer, expiresIn, stranger, keyId })` signs a token as the issuer, or with a key it never published.
- `client(id, secret)` is a client it gives tokens to by client credentials.
- `approve(authorizeAddress, claims, { expiresIn })` is its sign-in page. It answers the address it sends the browser
  back to, with a code its token endpoint takes once, with the PKCE verifier.
- `asked` is what was asked of it.
- `/authorize` is a page asking for an email, which signs that email in as `approve` does. `/logout` sends the browser
  back to `post_logout_redirect_uri`.
- Every answer may be read by a page on another address, as a single-page app's sign-in asks from its own.

Each takes `fetch`, the global one unless it's given another. A checker or credentials made without what they need is a
programmer's mistake, and throws. They need an issuer; an audience or a client; and a client's id and secret. Anything a
token, an issuer or its answer can get wrong is a `problem`, never thrown.

`src/` has a file for each export, `discover.ts`, which reads an issuer's configuration and keeps it, and
`signInPage.ts`, the stand-in's sign-in page.
