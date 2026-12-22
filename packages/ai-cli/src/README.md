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
| `mcp.ts`          | `serveMcp`: tools for an agent over MCP, a JSON-RPC message a line on stdio |

**`cli.ts`.** What was typed wrong is said in a sentence, and ends with 1. `serve` resolves its exit code once its
server stops. `--ai` and `--model` (else `CURLYTAIL_AI`, `CURLYTAIL_AI_MODEL`) are told to the AI module (`chooseAi`),
and `edit` is the module's `editWidget`, as the agent's `edit_widget` is.

**`serve.ts`** uses the AI module's `serveLocal`. It builds for `--studio` beside the routes, and its ping answers its
version and routes.

**`agent.ts`** loads the app at `--app` (`loadAppInNode`). It gives its kit's tools and the studio's (`kitTools`,
`studioTools`), served over MCP on stdio (`mcp.ts`). It also reads a file's JSON, or says why not.

**`mcp.ts`.** A tool's `run(args)` (the AI module's `AgentTool`) answers text, or `{ text, isError }` for what the agent
must put right; one that throws answers the same way. It answers `initialize` (with the version asked for when it's
one of `VERSIONS`, else the newest), `ping`, `tools/list` and `tools/call`. Nothing else may write to its output.

**`studioClient.ts`** is the server's client, with the builds, extensions, releases and webviews modules' clients beside
it.
