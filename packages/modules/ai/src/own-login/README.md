# ai/src/own-login

Claude Code, or OpenAI's Codex, on your own login, for a web page to use. It needs no API key, only the `claude` or
`codex` you're already signed in to. `../node/` asks the AI with it and serves its routes with it; `curlytail-ai` (in
`packages/ai-cli`) serves them on this machine and opens a tunnel to them, through the `./node` entry.

| Export (`index.ts`)                                                         | What it is                                                               |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `askClaude({ system, content, schema, model, effort, onProgress }, signal)` | Asks `claude -p`, and resolves its answer checked against `schema`       |
| `askCodex({ system, content, schema, model, effort, onProgress }, signal)`  | `askClaude`'s twin on `codex exec`, on your ChatGPT login                |
| `jsonRoutes(handlers, { maxBodyBytes, label })`                             | A Hono app of routes, each a JSON POST to a handler's JSON answer        |
| `jsonMiddleware(handlers, options)`                                         | The same as Node middleware, `(req, res, next)`                          |
| `serveLocal({ app, port, token, origins, ping })`                           | Serves `app` on 127.0.0.1 only, behind a token                           |
| `sameToken(given, token)`                                                   | Compares tokens in the same time however much matches                    |
| `openTunnel(url, { timeout, onStop, onFetch })`                             | Makes `serveLocal`'s address reachable through a Cloudflare quick tunnel |
| `tunnelAddress(text)`                                                       | The tunnel's address, found in what `cloudflared` prints                 |

**`askClaude`** resolves the `structured_output` of `claude -p`. It runs without the local setup (no tools, MCP, skills
or settings), from the temp folder so no `CLAUDE.md` comes along.

- `content` is a string, or message content blocks (images too).
- Aborting `signal` kills it.
- `onProgress` hears `{ stage: 'thinking' }`, `{ stage: 'writing' }`, then `{ stage: 'writing', written }` as the
  answer's JSON grows.

**`askCodex`** takes the same arguments and gives the same answer. It runs with no user config, rules or saved session,
in a read-only sandbox in a temp folder of its own.

- `system` comes after Codex's own instructions, which can't be replaced.
- A schema OpenAI's strict mode can express goes as `--output-schema`. Its optional properties are allowed to be
  `null`, and the `null`s are dropped from the answer.
- A schema it can't express (an open object or map, `oneOf`) is given in the prompt, and the reply is parsed as JSON, so
  check what comes back.
- Pictures go as files. `model` left out is the login's default, and `effort` `max` is Codex's `xhigh`.
- `onProgress` hears thinking, writing, then the whole answer as `written`. Codex doesn't send it in pieces.

**`jsonRoutes`** sends each path's JSON body to `handler(body, signal, progress)`, and answers with what it returns.

- A throw answers `{ error }`: a 500, or the 4xx its `status` says for what the caller got wrong, which isn't logged.
- A request closed early is a 499.
- Only `application/json` is taken, so no other site can POST to it without a preflight.
- A request that accepts `application/x-ndjson` gets each `progress(fields)` as a `{ progress }` line, then
  `{ answer }` or `{ error }`.

**`jsonMiddleware`** fits in Vite's dev server, or alongside other routes.

**`serveLocal`** wants `token` on every request, and answers only `origins` when they're given. It answers the
preflight Chrome asks of a public page calling localhost. `GET /api/ping` answers `{ ok: true, ...ping }`. It resolves
`{ server, url, token }`.

**`openTunnel`** needs no account, and gives a new random address each time.

- It uses `cloudflared` if it's installed. Otherwise it fetches Cloudflare's own through `npx` (the `cloudflared`
  package) the first time, which `onFetch` hears.
- It resolves `{ url, close }` once it has its `https://….trycloudflare.com` address.
- It rejects saying why when neither is there, or when no address comes in `timeout` (30s, with two minutes more for
  fetching).
- `onStop(code)` hears it stop by itself once it's open. It closes when this process exits.

Two files need no Node, so a page or a Worker takes them as they are:

| File        | What it is                                                   |
| ----------- | ------------------------------------------------------------ |
| `client.ts` | For the page that calls a route: reading its progress stream |
| `stream.ts` | For a Hono route that answers the same way                   |

**`client.ts`.** `readAnswer(response, onProgress, stopped)` reads a progress stream. It calls `onProgress(fields)` for
each `{ progress }` line, then resolves the answer. An `{ error }` line throws, and a stream that ends with neither
throws `stopped`. `ACCEPT_PROGRESS` is the `Accept` that asks for a stream, `isProgressStream(response)` says whether one
came back, and `NDJSON` is its type.

**`stream.ts`.** `wantsProgress(c)` says whether the request asked for progress. `streamAnswer(c, run)` answers it:
`run(progress)` writes each `progress(fields)` as a line and resolves the last, `{ answer }` or `{ error }`.
`jsonRoutes` is made with it.

`types.ts` holds what the Node part takes and gives (`AskClaudeOptions`, `AskProgress`, `Content`, `JsonSchema`,
`JsonHandlers`, `LocalServer`, `Tunnel`…); the client's are in `client.ts`, so a page's types need nothing of Node's.
`lines.ts` splits what `claude` and `codex` print into lines. `claude/`, `codex/` and `local/` each have a README.
