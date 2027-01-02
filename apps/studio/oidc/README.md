# studio-app/oidc

`npm run dev:oidc`, from the repo's root, runs the example's loop signing in through an OIDC provider in Docker, in place
of the example's stand-in sign-in. The loop is `npm run dev:example`: the API, the studio, the example app and its
admin, each a process of its own. It's the whole flow a deployed studio has, with nothing to sign up for.

The provider is [mock-oauth2-server](https://github.com/navikt/mock-oauth2-server) in Docker, at
`http://localhost:8089/curlytail`. Its sign-in page takes any name, and the claims typed under it
(`{"email": "editor@example.com"}`, the email the studio records you by). Docker must be running already. The script
says so when it isn't, and takes the provider down when the loop stops.

| File            | What it is                                                                      |
| --------------- | ------------------------------------------------------------------------------- |
| `devOidc.ts`    | The script: the provider up, then the example's dev servers with `DEV_OIDC` set |
| `compose.yaml`  | The provider, its image pinned, on port 8089                                    |
| `provider.json` | Its settings: the sign-in page, and five-minute tokens for the API              |

**`devOidc.ts`** brings the provider up (`docker compose up --wait`), then the API on 5198, the studio on 5197, the
example app on 5320 and the admin on 5330. `DEV_OIDC` sets the studio's dev server's settings (`STUDIO_OIDC_*`,
which its `/studio.json` names the provider with) and its API's (`OIDC_ISSUER`, `OIDC_AUDIENCE`). So the API takes
only the provider's tokens.

**`provider.json`.** Its tokens are for the API (`aud: http://localhost:5198/api`, the API's own address). It's
absolute, as RFC 8707 asks of an audience sent as `resource`. They last five minutes, so renewing them is seen in a
session.

A script comes in the same way, by client credentials (`@curlytail/sdk/login`): the provider gives any client a token.
