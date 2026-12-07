# claude

Asking Claude Code (`claude -p`) on the local login for a structured answer.

- `askClaude.ts` runs `claude -p`, sends it the request on stdin, and resolves the `structured_output` of its
  `result` event.
- `claudeStream.ts` reads what `claude` prints as it goes: `lineReader` splits it into lines, `parseLine` makes each an
  event, and `createProgress` turns the events into `{ stage, written }` for `onProgress`. `askCodex` reads Codex's
  lines with the same `lineReader` and `parseLine`.
