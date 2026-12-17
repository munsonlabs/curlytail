# packages/ai-cli/src

| File              | What it is                                                                                                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `cli.ts`          | `run(argv, { out, err, tunnel, env, signal })`: the command, what was typed wrong said in a sentence and ended with 1; `serve`, resolving its exit code once its server stops  |
| `usage.ts`        | `USAGE`, how it's used                                                                                                                                                         |
| `serve.ts`        | `serveAi`: the AI's routes on 127.0.0.1 with a token, for the origins given (ghostwriter's `serveLocal`), building for `--studio` beside them, its ping its version and routes |
| `studioClient.ts` | `buildStudio`: the studio as a build reads it and saves to it, the server's client with the builds, extensions, releases and webviews modules' beside it                       |
| `vite.ts`         | `curlytailAiPlugin()`: the AI in the studio's dev server                                                                                                                       |
