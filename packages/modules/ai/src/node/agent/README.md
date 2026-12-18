# ai/src/node/agent

What an agent (Claude Code, Claude Desktop, an editor, through MCP) is given to build widgets with: the same checks
the studio holds its own AI to, so what it saves opens in the studio as it would have been made there. Each tool is
`{ name, description, inputSchema, run }` (`AgentTool`), knowing nothing of how it's served; none asks an AI.

| File             | What it is                                                                                                                                                                                                                   |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `kitTools.ts`    | `kitTools({ kit, samples, componentsOf })`: `describe_kit`, `list_samples`, `validate_widget` (with the library's components, given or read by its id) and `edit_widget` (all or none, a file written back while it's valid) |
| `studioTools.ts` | `studioTools({ kit, studio })`, over a `BuildStudio`: `list_libraries`, `list_drafts`, `save_draft` (only a valid widget), `publish` (as Publish does: drafts, layouts and look together, on Preview) and `make_live`        |

What the agent gets wrong (a widget that isn't valid, a file that isn't JSON, nothing published) is answered as an
error it reads, `{ text, isError: true }`, never thrown.
