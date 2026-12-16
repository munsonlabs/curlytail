# server/src/auth

The locks a studio's server can have, each an **auth**: a function of a request and its host's `env` answering whether
it may in. The handler asks it of every request but those for `/published/`, which is open. An auth that says what a
refused request should send (`asksFor`, a `WWW-Authenticate` value) has it answered 401, asking for that; one that
doesn't, a 403. Cloudflare Access (`../cloudflare/access.ts`) and the dev server's `localOnly` (`../node/localOnly.ts`)
are auths of the same shape, each beside the host it belongs to; these two work on any host.

A secret is a **setting**: the value itself, or a function reading it from `env` (`(env) => env.STUDIO_TOKEN`), as a
Worker is given its secrets with each request, never when it starts. Unset, it lets nobody in.

| File             | What it is                                                                                                                       |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `bearerToken.ts` | `bearerToken(token)`: `Authorization: Bearer <token>`, for scripts                                                               |
| `basicAuth.ts`   | `basicAuth(password)`: the browser's own login box (`Authorization: Basic`), any user's name and this password                   |
| `sameToken.ts`   | Two tokens compared as SHA-256 digests, every byte of both, so a wrong one takes as long to refuse whatever its length or prefix |
| `setting.ts`     | `Setting`, a secret or how to read it from `env`, and `settingIn`, its value for a request                                       |
