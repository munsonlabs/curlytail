# codex

Asking OpenAI's Codex (`codex exec`) on the local ChatGPT login, as `askClaude` asks Claude: the same options, the same
answer, the same progress.

- `askCodex.ts` runs `codex exec` in a temp folder of its own, writes the schema and any pictures there, sends the
  prompt (`promptFor`) on stdin, and reads the answer from the file Codex writes (`parseReply`).
- `codexStream.ts` reads what `codex exec --json` prints: `createCodexProgress` hears it as `{ stage, written }`, and
  `codexFailure` finds the message of a failed turn. The lines are split and parsed by `../lines.ts`, as Claude's are.
- `strictSchema.ts` turns a JSON Schema into the strict form `--output-schema` takes, or says it can't (then the schema
  is asked for in words), and `withoutNulls` takes the `null`s strict mode adds back out of the answer.
