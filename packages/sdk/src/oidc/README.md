# sdk/src/oidc

The `./oidc` entry: tokens from any standard OIDC provider, by settings alone. One is checked against the issuer that
signed it (the server's lock), and one is got by client credentials (`../login/`). It speaks only the standards
(discovery, JWKS, OAuth's client credentials), so swapping one provider for another is a change of settings, never of
code. It runs wherever `fetch` and Web Crypto do: Node, a Worker, a browser. It knows nothing of what the token lets in.

| File                   | What it is                                                                                           |
| ---------------------- | ---------------------------------------------------------------------------------------------------- |
| `tokenChecker.ts`      | `tokenChecker(options)`: a function that checks a JWT, answering its `{ claims }` or a `{ problem }` |
| `clientCredentials.ts` | `clientCredentials(options)`: a function that gets a token, answering `{ token }` or `{ problem }`   |
| `discover.ts`          | Reads an issuer's configuration, and keeps it                                                        |
| `standin.ts`           | The `./oidc/standin` entry: `standInIssuer(options)`, an issuer in memory for tests                  |
| `signInPage.ts`        | The stand-in's sign-in page                                                                          |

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

**`standInIssuer`** answers its configuration, keys, token endpoint and sign-in page through its own `fetch`, sending
nothing over a network. A server answering with that `fetch` makes it a provider on this machine, for a page to sign in
with, as the example's dev server does at `/oidc`.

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
