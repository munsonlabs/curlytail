# sdk/src/login

The `./login` entry: what a script sends a server behind its sign-in, read from its environment. For a user:
[A script signing in](https://curlytail-docs.pages.dev/sdk/features/the-server#a-script-signing-in).

| File               | What it is                                                                       |
| ------------------ | -------------------------------------------------------------------------------- |
| `serverHeaders.ts` | `serverHeaders(env = process.env)`, the headers a script sends, answered in time |

## Changing it

- Settings come from the environment, never a command's arguments, where the shell's history and the list of what's
  running would show a secret.
- A script comes in as people do, through the studio's OIDC provider, as a client of its own (`../oidc/`'s
  `clientCredentials`). It runs on `fetch` alone, so Node, a Worker or a browser runs it alike.
- A token it asked for is kept for the process until it's nearly out.
