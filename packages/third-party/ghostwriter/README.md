<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/packages/main/docs/public/brand/marks/labs.svg" width="176" height="176" alt="Munson Labs Ghostwriter">

# @munsonlabs/ghostwriter

</div>

Claude Code, or OpenAI's Codex, on your own login, for a web page to use: no API key, the `claude` or `codex` you're already signed in to.

```ts
import { askClaude, jsonRoutes, serveLocal, type JsonSchema } from '@munsonlabs/ghostwriter'

const SUMMARY_SCHEMA: JsonSchema = { type: 'object', properties: { summary: { type: 'string' } }, required: ['summary'] }

const routes = jsonRoutes({
  '/api/summary': ({ text }: { text: string }, signal) =>
    askClaude<{ summary: string }>(
      { system: 'Summarise.', content: text, schema: SUMMARY_SCHEMA, model: 'claude-sonnet-5-5', effort: 'low' },
      signal,
    ),
})

const { url, token } = await serveLocal({ app: routes, origins: ['https://my-tool.example.com'] })
// The page calls `${url}/api/summary` with `Authorization: Bearer ${token}`.
```

| Export                                                                      | Does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `askClaude({ system, content, schema, model, effort, onProgress }, signal)` | Runs `claude -p` and resolves its `structured_output`, checked against `schema`. Without the local setup (no tools, MCP, skills, settings or `CLAUDE.md`), from the temp folder. `content` is a string, or message content blocks (images too). Aborting `signal` kills it. `onProgress` hears `{ stage: 'thinking' }`, `{ stage: 'writing' }`, then `{ stage: 'writing', written }` as the answer's JSON grows.                                                                                                                                                                                                                                                                                                                                                   |
| `askCodex({ system, content, schema, model, effort, onProgress }, signal)`  | `askClaude`'s twin on `codex exec`, on your ChatGPT login: the same arguments, the same answer. No user config, rules or saved session, in a read-only sandbox in a temp folder of its own; `system` comes after Codex's own instructions, which can't be replaced. A schema OpenAI's strict mode can say goes as `--output-schema` (optional properties allowed to be `null`, and the `null`s dropped from the answer); one it can't (an open object or map, `oneOf`) is given in the prompt and the reply parsed as JSON, so check what comes back. Pictures go as files. `model` left out is the login's default; `effort` `max` is Codex's `xhigh`. `onProgress` hears thinking, writing, then the whole answer as `written`: Codex doesn't send it in pieces. |
| `jsonRoutes(handlers, { maxBodyBytes, label })`                             | A Hono app: each path a POST from a JSON body to `handler(body, signal, progress)`'s JSON answer; a throw is `{ error }` (500, or the 4xx its `status` says, for what the caller got wrong, which isn't logged), a request closed early 499. Only `application/json` is taken, so no other site can POST to it without a preflight. A request that accepts `application/x-ndjson` gets each `progress(fields)` as a `{ progress }` line, then `{ answer }` or `{ error }`.                                                                                                                                                                                                                                                                                         |
| `jsonMiddleware(handlers, options)`                                         | The same as Node middleware, `(req, res, next)`: in Vite's dev server, or alongside other routes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `serveLocal({ app, port, token, origins, ping })`                           | Serves `app` on 127.0.0.1 only, wanting `token` on every request, answering only `origins` (when given), with the preflight Chrome asks of a public page calling localhost. `GET /api/ping` answers `{ ok: true, ...ping }`. Resolves `{ server, url, token }`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `sameToken(given, token)`                                                   | Compares tokens in the same time however much matches.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `openTunnel(url, { timeout, onStop, onFetch })`                             | Makes `serveLocal`'s address reachable from the internet through a Cloudflare quick tunnel (no account, a new random address each time): `cloudflared` if it's installed, else Cloudflare's own fetched through `npx` (the `cloudflared` package) the first time, which `onFetch` hears. Resolves `{ url, close }` once it has its `https://….trycloudflare.com` address, or rejects saying why (neither there, no address in `timeout`, 30s, two minutes more for fetching). `onStop(code)` hears it stop by itself once it's open; it closes when this process exits. `tunnelAddress(text)` finds that address in what cloudflared prints.                                                                                                                       |

Three entries need no Node, so a page or a Worker takes them as they are:

| Entry                            | Exports                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@munsonlabs/ghostwriter/client` | For the page that calls a route. `readAnswer(response, onProgress, stopped)` reads a progress stream: `onProgress(fields)` for each `{ progress }` line, then the answer; an `{ error }` line throws, and a stream that ends with neither throws `stopped`. `ACCEPT_PROGRESS` is the `Accept` that asks for one, `isProgressStream(response)` whether one came back, and `NDJSON` its type.                                                                    |
| `@munsonlabs/ghostwriter/stream` | For a Hono route of your own that answers the same way. `wantsProgress(c)` is whether the request asked; `streamAnswer(c, run)` answers it, `run(progress)` writing each `progress(fields)` as a line and resolving the last, `{ answer }` or `{ error }`. `jsonRoutes` is made with it.                                                                                                                                                                       |
| `@munsonlabs/ghostwriter/asking` | For whatever asks a model and checks what it answers. `askUntilRight({ ask, check, retry, refused, tries })` asks up to `tries` times (3): `ask(again, attempt)` answers, `check(answer, attempt)` says `{ passed }` or `{ issues }`, `refused(issues)` hears why one didn't pass and `retry(answer, issues)` is what the next try is told. It resolves `{ answer, passed }`, or the last try's `{ issues }`; `Checked` and `AskedUntilRight` are their types. |

On a page, with progress:

```ts
import { ACCEPT_PROGRESS, readAnswer } from '@munsonlabs/ghostwriter/client'

const response = await fetch(`${url}/api/summary`, {
  method: 'POST',
  headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', accept: ACCEPT_PROGRESS },
  body: JSON.stringify({ text }),
})
const { summary } = await readAnswer<{ summary: string }>(response, (fields) => console.log(fields.stage))
```

## TypeScript

Ghostwriter is written in TypeScript for Node 20 and up, and each entry ships its declarations beside it
(`dist/<entry>.d.mts`, in its `exports`' `types`):

```ts
import type { AskClaudeOptions, AskProgress, Content, JsonHandlers, ServeLocalOptions, Tunnel } from '@munsonlabs/ghostwriter'
import type { ProgressFields, StreamLine } from '@munsonlabs/ghostwriter/client'
```

| Type                                                              | What it holds                                                                                                                           |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `AskOptions`, `AskClaudeOptions`, `AskCodexOptions`               | What `askClaude` and `askCodex` take (`askClaude` always wants `model` and `effort`). Both take the answer's type: `askClaude<Answer>`. |
| `AskProgress`                                                     | What `onProgress` hears: `{ stage: 'thinking' \| 'writing', written? }`.                                                                |
| `Content`, `TextBlock`, `ImageBlock`                              | What's asked: a string, or message content blocks.                                                                                      |
| `JsonSchema`                                                      | A JSON Schema, as an object.                                                                                                            |
| `JsonHandler`, `JsonHandlers`, `JsonRoutesOptions`                | What `jsonRoutes` and `jsonMiddleware` take. A handler's body is `any`: it says what it expects.                                        |
| `ServeLocalOptions`, `LocalServer`                                | What `serveLocal` takes and resolves.                                                                                                   |
| `OpenTunnelOptions`, `Tunnel`                                     | What `openTunnel` takes and resolves.                                                                                                   |
| `ProgressFields`, `StreamLine`, `LastLine` (`./client`)           | A progress stream's lines; `./stream` exports them too. `readAnswer<Answer>` takes the answer's type.                                   |
| `Checked`, `AskedUntilRight`, `AskUntilRightOptions` (`./asking`) | What `askUntilRight`'s check says, what it resolves, and what it takes.                                                                 |

The types of the main entry are in `src/types.ts`; the client's are in `src/client.ts`, so a page's types need nothing
of Node's. In `src/`, everything is imported by a relative path with no extension, since an app may read the source (its
`source` export condition). `npm run check` checks the types too: `vp check`, then `tsc`.
