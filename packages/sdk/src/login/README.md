# sdk/src/login

The `./login` entry: what a script sends a locked server, read from the environment it runs in. So no secret is typed
into a command's arguments, where the shell's history and the list of what's running would show it.

A script comes in the way people do, through the studio's OIDC provider, as a client of its own, by client credentials.
The token is asked for with `@munsonlabs/tokengate`, which is carried in the sdk's build, as it isn't on npm. It runs on
`fetch` alone, so Node, a Worker or a browser runs it alike.

| File               | What it is                                                                       |
| ------------------ | -------------------------------------------------------------------------------- |
| `serverHeaders.ts` | `serverHeaders(env = process.env)`, the headers a script sends, answered in time |

`serverHeaders` answers `Authorization: Bearer` with a token:

| Setting                             | What it is                                                           |
| ----------------------------------- | -------------------------------------------------------------------- |
| `CURLYTAIL_OIDC_ISSUER`             | The provider the token is asked of                                   |
| `CURLYTAIL_CLIENT_ID`               | The client it's given to                                             |
| `CURLYTAIL_CLIENT_SECRET`           | The client's secret                                                  |
| `CURLYTAIL_OIDC_AUDIENCE`           | The API it's for, sent as `resource`                                 |
| `CURLYTAIL_OIDC_AUDIENCE_PARAMETER` | What to send the audience as, for a provider that names it otherwise |
| `CURLYTAIL_OIDC_SCOPE`              | The scope asked for                                                  |
| `CURLYTAIL_TOKEN`                   | A token it has, sent in place of asking for one                      |

- A token it asked for is kept for the process until it's nearly out.
- A token the provider wouldn't give, or settings only half there, is a `ServerError` (401) saying why.
- With none of them set, it answers `{}`.
