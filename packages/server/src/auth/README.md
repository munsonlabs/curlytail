# server/src/auth

The locks a studio's server can have, each an **auth**: a function of a request and its host's `env` answering whether
it may in, or `{ person }`, who it came in as, which the handler hands each route (`context.person`) to record, with
who it is to the roles (its email, groups and client) and its role. The handler asks it of every request but those for `/published/`, which is open. An auth that says what a
refused request should send (`asksFor`, a `WWW-Authenticate` value) has it answered 401, asking for that; one that
doesn't, a 403. Each works on any host.

A setting is the value itself, or a function reading it from `env` (`(env) => env.OIDC_ISSUER`), as a Worker is given
its settings with each request, never when it starts. Unset, it lets nobody in.

| File             | What it is                                                                                                                                                                                                                                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `localOnly.ts`   | `localOnly`: a request addressed to this machine (`localhost`, `127.0.0.1`), as a dev server's are, signed in as `this machine`; any other host refused                                                                                                                                                                  |
| `oidc.ts`        | `oidc({ issuer, audience or clientId, allow, claims, person })`: a bearer token from any standard OIDC provider, checked by `@munsonlabs/tokengate` (its keys found through the issuer's discovery), and with `allow` only its emails, domains, groups or clients; `oidcFromEnv()`, the same read from `OIDC_*` settings |
| `anyOf.ts`       | `anyOf(...auths)`: in when any of them lets it in; a refusal asks for what the first that asks wants                                                                                                                                                                                                                     |
| `roles.ts`       | `rolesFor`: a token's role across the studio (the highest its role claim gives, a viewer when it gives none), and whether it's an admin (the claim says so, or the `admins` list names it); nothing while neither is set                                                                                                 |
| `setting.ts`     | `Setting`, a value or how to read it from `env`, and `settingIn`, its value for a request                                                                                                                                                                                                                                |
| `listSetting.ts` | `ListSetting`, a list or a setting of one separated by commas, and `listIn`, its items for a request, in lower case                                                                                                                                                                                                      |
