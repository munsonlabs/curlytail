# ai/src/own-login

Claude Code, or OpenAI's Codex, on your own login, for a web page to use. It needs no API key, only the `claude` or
`codex` you're already signed in to. `../node/` asks the AI with it and serves its routes with it; `curlytail-ai` (in
`packages/ai-cli`) serves them on this machine, and with `--tunnel` opens a tunnel to them, through the `./node` entry.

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

`readAnswer.ts`, `stream.ts` and `reply.ts` need no Node, so a page or a Worker takes them as they are:

- `readAnswer` reads a progress stream, and `streamAnswer` answers one (`jsonRoutes` is made with it).
- `reply.ts` asks for a schema in words and reads the JSON a reply holds, for Codex and the Claude API (`../hosted/`).
- `types.ts` holds the Node part's shapes; a page's are in `readAnswer.ts`, so they need nothing of Node's.

`claude/`, `codex/` and `local/` each have a README.

`lines.ts` reads what a command prints a JSON line at a time (`lineReader`, `parseLine`), for both `askClaude` and
`askCodex`.

- **Nothing of the machine comes along.** `askClaude` runs without tools, MCP, skills or settings, from the temp folder
  so no `CLAUDE.md` does. `askCodex` runs with no user config, rules or saved session, read-only in a temp folder.
- **Codex's schemas.** One OpenAI's strict mode can express goes as `--output-schema`, its optional properties allowed
  to be `null` and the `null`s dropped. One it can't (an open object, `oneOf`) goes in the prompt, so check the reply.
- **Only `application/json` is taken** by `jsonRoutes`, so no other site can POST to it without a preflight. A throw
  answers `{ error }`, a 500 or the 4xx its `status` says (not logged), and a request closed early is a 499.
- **Progress** is NDJSON for a request that accepts `application/x-ndjson`: `{ progress }` lines, then `{ answer }` or
  `{ error }`. A stream that ends with neither throws `stopped` in `readAnswer`.
- **`serveLocal`** listens on 127.0.0.1 only, wants `token` on every request (`sameToken`, in constant time), and
  answers only `origins` when given. It answers the preflight Chrome asks of a public page calling localhost.
- **`openTunnel`** uses `cloudflared` if installed, else fetches it through `npx` the first time (`onFetch`). It times
  out after 30s, with two minutes more for fetching, and closes when this process exits.
