# sdk/src/mcp

The `./mcp` entry: an MCP server's answers to an agent, tools only, however its messages come. It needs nothing of Node,
so `curlytail-ai mcp` serves it on stdio and a studio's API over HTTP (`/mcp`), with the same code.

| File        | What it is                                                                           |
| ----------- | ------------------------------------------------------------------------------------ |
| `server.ts` | `createMcpServer({ name, version, instructions, tools })`: `respond` and `answer`    |
| `tools.ts`  | `McpTool`, what a tool is; `McpAnswer` and `McpImage`, what it answers; `McpMessage` |

- It answers `initialize` (with the version asked for when it's one of `MCP_VERSIONS`, else the newest), `ping`,
  `tools/list` and `tools/call`. A notification, with no id, is answered nothing.
- A tool's `run(args)` answers text, or `{ text, isError }` for what the agent must put right. One that throws answers
  the same way, its message the text, never a failed call.
- An answer's `images` follow its text as MCP's image content, `{ type: 'image', data, mimeType }`.
