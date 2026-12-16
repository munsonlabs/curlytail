# sdk/src/login

The `./login` entry: what a script sends a locked server, read from the environment it runs in, so no secret is typed
into a command's arguments, where the shell's history and the list of what's running would show it. It imports
nothing, so Node, a Worker or a browser runs it alike.

| File               | What it is                                                                                                                                                                                                                                                                   |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `serverHeaders.ts` | `serverHeaders(env = process.env)`: `Authorization: Bearer` from `CURLYTAIL_TOKEN`, `Authorization: Basic` from `CURLYTAIL_PASSWORD` (never both), and an Access service token's two headers from `CF_ACCESS_CLIENT_ID` and `CF_ACCESS_CLIENT_SECRET`; `{}` when none is set |
