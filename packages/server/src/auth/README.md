# server/src/auth

The locks a studio's server can have, each an **auth**, and each working on any host.

An auth is a function of a request and its host's `env`. It answers whether the request may come in, or `{ person }`,
who it came in as. That holds who it is to the roles (its email, groups and client) and its role. The handler hands it
to each route as `context.person`, to record. The handler asks it of every request but those for `/published/`, which is
open.

An auth that says what a refused request should send (`asksFor`, a `WWW-Authenticate` value) has it answered 401, asking
for that. One that doesn't is answered 403.

A setting is the value itself, or a function reading it from `env` (`(env) => env.OIDC_ISSUER`). That's because a Worker
is given its settings with each request, never when it starts. Unset, it lets nobody in.

| File             | What it is                                                                                |
| ---------------- | ----------------------------------------------------------------------------------------- |
| `localOnly.ts`   | `localOnly`, letting in a request addressed to this machine                               |
| `oidc.ts`        | `oidc(…)`, letting in a bearer token from any standard OIDC provider                      |
| `anyOf.ts`       | `anyOf(...auths)`, letting a request in when any of them does                             |
| `roles.ts`       | `rolesFor`, a token's role across the studio and whether it's an admin                    |
| `setting.ts`     | `Setting`, a value or how to read it from `env`, and `settingIn`, its value for a request |
| `listSetting.ts` | `ListSetting`, a list or a setting separated by commas, and `listIn`, its items           |

**`localOnly.ts`.** A request addressed to `localhost` or `127.0.0.1`, as a dev server's are, comes in as
`this machine`. A request to any other host is refused. The address is what the sender wrote, so a host lets it
decide only where nothing else can reach it: the Node middleware refuses one naming this machine from elsewhere.

**`oidc.ts`.** `oidc({ issuer, audience or clientId, allow, claims, person })` checks the token with
`@curlytail/sdk/oidc`'s `tokenChecker`, finding its keys through the issuer's discovery. With `allow`, only its emails,
domains, groups or clients are let in. An email counts only where the token says it was verified, unless
`trustUnverifiedEmail` is `'true'`. `oidcFromEnv()` is the same, read from the `OIDC_*` settings.

**`anyOf.ts`.** A refusal asks for what the first auth that asks wants.

**`roles.ts`.** `rolesFor` gives a token's role across the studio: the highest its role claim gives, or a viewer when it
gives none. It's an admin when the claim says so, or the `admins` list names it. While neither is set, it gives nothing.

**`listSetting.ts`.** `listIn` gives a list's items for a request, in lower case.
