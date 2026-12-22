# sdk/src/oidc

The `./oidc` entry: tokens from any standard OIDC provider, by settings alone, checked against the issuer that signed
them or got by client credentials. For a user: [Tokens](https://curlytail-docs.pages.dev/sdk/features/the-server#tokens).

| File                   | What it is                                                                                            |
| ---------------------- | ----------------------------------------------------------------------------------------------------- |
| `tokenChecker.ts`      | `tokenChecker(options)`: a function that checks a JWT, answering its `{ claims }` or a `{ problem }`  |
| `clientCredentials.ts` | `clientCredentials(options)`: a function that gets a token, answering `{ token }` or `{ problem }`    |
| `discover.ts`          | Reads an issuer's configuration, and keeps it; `currentFetch`, the global `fetch` as it is when asked |
| `standin.ts`           | The `./oidc/standin` entry: `standInIssuer(options)`, an issuer in memory for tests                   |
| `signInPage.ts`        | The stand-in's sign-in page                                                                           |

## Changing it

- **It speaks only the standards** (discovery, JWKS, client credentials), so swapping a provider is a change of settings,
  never of code. It runs wherever `fetch` and Web Crypto do, and knows nothing of what a token lets in.
- The configuration is read once, and again only after reading it failed. Keys are read again for one it hasn't got, no
  more than every 30 seconds, so a forged key id can't make it hammer the issuer.
- A signature is checked by a key pair only, and the issuer must be the configuration's and the one asked of.
- The issuer, its keys and its token endpoint are https, or plain http only on a private host: keys read over plain
  http from anywhere else could be anyone's.
- Many asking `clientCredentials` at once share one request. The secret goes in the header, or in the form where the
  issuer takes it only there.
- The stand-in sends nothing over a network, and every answer may be read from another address, as a single-page app's
  sign-in asks from its own. Its `/authorize` asks for an email, and its code is taken once, with the PKCE verifier.
- Made without an issuer, an audience or a client, or a client's id and secret, is a programmer's mistake, and throws.
  Anything a token, an issuer or its answer gets wrong is a `problem`.
