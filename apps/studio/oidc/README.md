# studio-app/oidc

`npm run dev:oidc`, from the repo's root: the example's loop (`npm run dev:example`: the API, the studio and the feed,
each a process of its own) with the studio signing in through
an OIDC provider on this machine, the whole flow a deployed studio has, with nothing to sign up for. The provider is
[mock-oauth2-server](https://github.com/navikt/mock-oauth2-server) in Docker, at `http://localhost:8089/curlytail`:
its sign-in page takes any name, and the claims typed under it (`{"email": "editor@example.com"}`, the email the
studio records you by). Docker must be running already; the script says so when it isn't, and takes the provider down
when the loop stops.

| File            | What it is                                                                                                                                                                                                                                                                                                                                                  |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `devOidc.ts`    | The script: the provider up (`docker compose up --wait`), then the three dev servers (the API on 5198, the studio on 5197, the feed on 5320) with `DEV_OIDC` set: the studio's dev server's (`STUDIO_OIDC_*`, which its `/studio.json` names the provider with) and its API's (`OIDC_ISSUER`, `OIDC_AUDIENCE`), so the API takes only the provider's tokens |
| `compose.yaml`  | The provider, its image pinned, on port 8089                                                                                                                                                                                                                                                                                                                |
| `provider.json` | Its settings: the sign-in page, and tokens for the API (`aud: http://localhost:5198/api`, the API's own address, absolute as RFC 8707 asks of an audience sent as `resource`) lasting five minutes, so renewing them is seen in a session                                                                                                                   |

A script comes in the same way, by client credentials (`@curlytail/sdk/login`): the provider gives any client a token.
