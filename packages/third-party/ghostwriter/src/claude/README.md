# claude

Asking Claude Code (`claude -p`) on the local login for a structured answer.

- `askClaude.ts` runs `claude -p`, sends it the request on stdin, and resolves the `structured_output` of its
  `result` event.
- `claudeStream.ts` reads what `claude` prints as it goes: `createProgress` turns its events into `{ stage, written }`
  for `onProgress`. The lines are split and parsed by `../lines.ts`, as Codex's are.
