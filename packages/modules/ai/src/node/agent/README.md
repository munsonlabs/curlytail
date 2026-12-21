# ai/src/node/agent

What an agent (Claude Code, Claude Desktop, an editor, through MCP) is given to build widgets with. It's held to the
same checks the studio holds its own AI to, so what it saves opens in the studio as if it had been made there. Each tool
is `{ name, description, inputSchema, run }` (`AgentTool`) and knows nothing of how it's served. None asks an AI.

| File             | What it is                                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| `kitTools.ts`    | `kitTools({ kit, samples, componentsOf })`: the kit described, its samples, and widgets checked and edited       |
| `studioTools.ts` | `studioTools({ kit, studio, live })`, over a `BuildStudio`: a studio's libraries and drafts, saved and published |

**`kitTools`** are:

- `describe_kit` and `list_samples`;
- `validate_widget`, with the library's components, given or read by its id, and its extensions' blocks;
- `edit_widget`, all or none, with a `.json` file it read by `path` written back while it's valid.

**`studioTools`** are:

- `list_libraries` and `list_drafts`;
- `save_draft`, which saves only a widget valid with the library's extensions' blocks (`libraryKit`);
- `publish`, as Publish does: drafts, layouts and look together, on Preview;
- `make_live`, only with `live`, as what's live is what readers see.

What the agent gets wrong (a widget that isn't valid, a file that isn't JSON, nothing published) is answered as an
error it reads, `{ text, isError: true }`, never thrown.
