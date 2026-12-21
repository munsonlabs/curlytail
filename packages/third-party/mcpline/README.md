<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/packages/main/docs/public/brand/marks/labs.svg" width="176" height="176" alt="Munson Labs Mcpline">

# @munsonlabs/mcpline

</div>

Tools for an agent (Claude Code, Claude Desktop, an editor) over the Model Context Protocol, on stdio. It sends a
JSON-RPC message a line each way, and lists and calls the tools. It knows nothing of what the tools do, and needs nothing but Node.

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

| Export                                                                | What it is                                               |
| --------------------------------------------------------------------- | -------------------------------------------------------- |
| `serveMcp({ name, version, instructions, tools }, { input, output })` | The server, on stdin and stdout or the streams given     |
| `createMcpServer(options)`                                            | Its answers alone: `answer(line)`, the line to send back |
| `Tool`                                                                | A tool: `{ name, description, inputSchema, run }`        |
| `VERSIONS`                                                            | The protocol's versions it speaks, the newest first      |

**`serveMcp`** runs on the streams it's given (a test's own, say), else stdin and stdout. It resolves once its input
closes and everything asked is answered. Nothing else may write to its output, so log to stderr.

**`createMcpServer`**'s `answer(line)` gives nothing back for a notification.

**A tool's `run(args)`** answers text, or `{ text, isError }` for something the agent must put right. A tool that
throws answers its message the same way: as an error the agent reads, not a failed call.

**`initialize`** answers with the version asked for when it's one of `VERSIONS`, else the newest.

It answers `initialize`, `ping`, `tools/list` and `tools/call`.

- Any other method is the protocol's "no such method".
- A tool it hasn't got is "invalid params".
- A line that isn't JSON is a parse error.

`src/` holds `server.ts` (the answers), `stdio.ts` (the lines) and `types.ts`.
