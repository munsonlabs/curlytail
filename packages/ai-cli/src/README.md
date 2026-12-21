# packages/ai-cli/src

| File              | What it is                                                                  |
| ----------------- | --------------------------------------------------------------------------- |
| `cli.ts`          | `run(argv, { out, err, tunnel, env, signal })`: the command                 |
| `usage.ts`        | `USAGE`, how it's used                                                      |
| `serve.ts`        | `serveAi`: the AI's routes on 127.0.0.1 with a token, for the origins given |
| `agent.ts`        | `mcp`, `schema` and `edit`'s parts                                          |
| `scores.ts`       | `eval`'s lines: a feed's score in words, or why it failed, and the total    |
| `studioClient.ts` | `buildStudio`: the studio as a build reads it and saves to it               |
| `vite.ts`         | `curlytailAiPlugin()`: the AI in the API's dev server                       |

**`cli.ts`.** What was typed wrong is said in a sentence, and ends with 1. `serve` resolves its exit code once its
server stops.

**`serve.ts`** uses ghostwriter's `serveLocal`. It builds for `--studio` beside the routes, and its ping answers its
version and routes.

**`agent.ts`** loads the app at `--app` (`kitFromApp`). It gives its kit's tools and the studio's (`kitTools`,
`studioTools`), served over MCP on stdio (`@munsonlabs/mcpline`). It also reads a file's JSON, or says why not.

**`studioClient.ts`** is the server's client, with the builds, extensions, releases and webviews modules' clients beside
it.
