# server/src/auth

The auths a studio's server can have, each working on any host.

An auth is a function of a request and its host's `env`. It answers whether the request may come in, or `{ person }`,
who it came in as. That holds who it is to the roles (its email, groups and client) and its role. The handler hands it
to each route as `context.person`, to record. The handler asks it of every request but those for `/published/` and
`/api/health`, which are open.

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

**`localOnly.ts`.** A request addressed to `localhost`, `127.0.0.1` or `[::1]`, as a dev server's are, comes in as
`this machine`. A request to any other host is refused. The address is what the sender wrote, so a host lets it
decide only where nothing else can reach it: the Node middleware refuses one naming this machine from elsewhere.

**`oidc.ts`.** `oidc({ issuer, audience or clientId, allow, claims, person })` checks the token with
`@curlytail/sdk/oidc`'s `tokenChecker`, finding its keys through the issuer's discovery. With `allow`, only its emails,
domains, groups or clients are let in. An email counts only where the token says it was verified, unless
`trustUnverifiedEmail` is `'true'`. `oidcFromEnv()` is the same, read from the `OIDC_*` settings.

An issuer whose configuration or keys can't be read is answered 503 and logged, never refused 401: a studio answers a
401 by signing in again, which would loop.

**`anyOf.ts`.** A refusal asks for what the first auth that asks wants, and points where the first that says does.

**`signInAt`.** An auth that takes a provider's tokens says where they come from, for a client that signs people in
itself: `oidc()`'s is its issuer. A 401 then points to `/.well-known/oauth-protected-resource` and the path asked.

**`roles.ts`.** `rolesFor` gives a token's role across the studio: the highest its role claim gives, or a viewer when it
gives none. It's an admin when the claim says so, or when the `admins` list names it, whatever its token says, so a
studio is never left without one. While neither is set, it gives nothing.

**`listSetting.ts`.** `listIn` gives a list's items for a request, in lower case. The CORS origins (`cors.ts`) and a Worker's
folder are read through these too.
