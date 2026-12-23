# ai/src/node/agent

What an agent (Claude Code, Claude Desktop, an editor, through MCP) is given to build widgets with. It's held to the
same checks the studio holds its own AI to, so what it saves opens in the studio as if it had been made there. Each tool
is `{ name, description, inputSchema, run }` (`AgentTool`) and knows nothing of how it's served. None asks an AI.

| File              | What it is                                                                                                       |
| ----------------- | ---------------------------------------------------------------------------------------------------------------- |
| `kitTools.ts`     | `kitTools({ kit, samples, componentsOf, files })`: the kit described, its samples, widgets checked and edited    |
| `studioTools.ts`  | `studioTools({ kit, studio, live })`, over a `BuildStudio`: a studio's libraries and drafts, saved and published |
| `instructions.ts` | `AGENT_INSTRUCTIONS`: what an agent reads as it connects, on a machine or the API                                |

**`kitTools`** are:

- `describe_kit` and `list_samples`;
- `validate_widget`, with the library's components, given or read by its id, and its extensions' blocks;
- `edit_widget`, all or none, with a `.json` file it read by `path` written back while it's valid. A file is read
  and written through `files`, where there are files: without it, as on the API, no tool takes a `path`.

**`studioTools`** are, over a studio (`ToolsStudio`) that's a client on a machine and the server's own on the API:

- `list_libraries`, also alone as `listLibraries(studio)`, and `list_drafts`;
- `save_draft`, which saves only a widget valid against the kit, with the library's extensions' blocks where the
  studio gives them (`libraryKit`), and is there only with a kit;
- `publish`, as Publish does: drafts, layouts and look together, on Preview;
- `make_live`, only with `live`, as what's live is what readers see.

What the agent gets wrong (a widget that isn't valid, a file that isn't JSON, nothing published) is answered as an
error it reads, `{ text, isError: true }`, never thrown.
