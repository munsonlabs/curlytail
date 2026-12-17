<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/packages/main/docs/public/brand/marks/labs.svg" width="176" height="176" alt="Munson Labs Mcpline">

# @munsonlabs/mcpline

</div>

Tools for an agent (Claude Code, Claude Desktop, an editor) over the Model Context Protocol, on stdio: a JSON-RPC
message a line each way, the tools listed and called. It knows nothing of what the tools do, and needs nothing but Node.

```ts
import { serveMcp, type Tool } from '@munsonlabs/mcpline'

const tools: Tool[] = [
  {
    name: 'shout',
    description: 'Says it louder.',
    inputSchema: { type: 'object', properties: { words: { type: 'string' } }, required: ['words'] },
    run: ({ words }) => String(words).toUpperCase(),
  },
]

await serveMcp({ name: 'shouting', version: '1.0.0', instructions: 'Shout when asked to.', tools })
```

| Export                                                                | Does                                                                                                                                                                                                                                |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `serveMcp({ name, version, instructions, tools }, { input, output })` | The server on stdin and stdout, or the streams given (a test's own, say): resolves once its input closes and everything asked is answered. Nothing else may write to its output; log to stderr.                                     |
| `createMcpServer(options)`                                            | Its answers alone: `answer(line)`, the line to send back, or nothing for a notification.                                                                                                                                            |
| `Tool`                                                                | `{ name, description, inputSchema, run }`: `run(args)` answers text, or `{ text, isError }` for what the agent must put right; a tool that throws answers its message the same way, as an error the agent reads, not a failed call. |
| `VERSIONS`                                                            | The protocol's versions it speaks, the newest first: `initialize` answers the one asked for when it's one, else the newest.                                                                                                         |

It answers `initialize`, `ping`, `tools/list` and `tools/call`; any other method is the protocol's "no such method",
a tool it hasn't got "invalid params", and a line that isn't JSON a parse error. `src/` is `server.ts`, the answers;
`stdio.ts`, the lines; and `types.ts`.
