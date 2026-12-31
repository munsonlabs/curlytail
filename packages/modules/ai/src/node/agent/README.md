# ai/src/node/agent

What an agent (Claude Code, Claude Desktop, an editor, through MCP) is given to build widgets with. It's held to the
same checks the studio holds its own AI to, so what it saves opens in the studio as if it had been made there. Each tool
is `{ name, description, inputSchema, run }` (`AgentTool`) and knows nothing of how it's served. None asks an AI.

| File              | What it is                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------------- |
| `kitTools.ts`     | `kitTools({ kit, samples, componentsOf, files })`: the kit described, its samples, widgets checked and edited |
| `studioTools.ts`  | `studioTools({ kit, studio, live, publicBytes, draw })`, over a `ToolsStudio`: every studio tool, together    |
| `lookTools.ts`    | `read_theme` and `save_theme`: a library's look, its tokens set from a design's variables                     |
| `layoutTools.ts`  | `list_layouts` and `save_layout`: a library's layouts, one saved beside the others                            |
| `imageTool.ts`    | `add_image`: a picture kept as the library's own image, given as bytes or by a public address                 |
| `previewTool.ts`  | `preview_widget`: a picture of a widget as the library draws it, where something can draw it                  |
| `instructions.ts` | `AGENT_INSTRUCTIONS`: what an agent reads as it connects, on a machine or the API                             |

Each tool that takes a library checks it with that library's kit (`kitsOf`): a webview's library (`<library>.<webview>`)
with its webview's own, from `webviews`, else the app's, with the blocks its extensions add.

**`kitTools`** are:

- `describe_kit`, of the library's kit when it's named, and `list_samples`;
- `validate_widget`, with the library's components, given or read by its id, and its extensions' blocks;
- `edit_widget`, all or none, with a `.json` file it read by `path` written back while it's valid. A file is read
  and written through `files`, where there are files: without it, as on the API, no tool takes a `path`.

**`studioTools`** are, over a studio (`ToolsStudio`) that's a client on a machine and the server's own on the API:

- `list_libraries`, also alone as `listLibraries(studio)`, `list_drafts`, `read_theme` and `list_layouts`;
- `save_draft`, which saves only a widget valid against the library's kit;
- `save_theme`, the tokens given over the look, each one of the kit's with a value that loads nothing
  (`requests/look.ts`), and `null` putting one back;
- `save_layout`, a layout admitted and valid against the kit and the library's widgets (`admitLayout`), in place of
  the one with its id;
- `add_image`, bytes in base64 or a public https address read with `publicBytes`, kept as the studio's upload keeps
  one (`IMAGE_FORMATS`, `MOST_IMAGE_BYTES`), answering its whole address, found by `keptFileName`;
- `publish`, as Publish does: drafts, layouts and look together, on Preview;
- `make_live`, only with `live`, as what's live is what readers see.

`save_draft`, `save_theme` and `save_layout` are there only with a kit. `preview_widget` is there only with `draw` too,
which `curlytail-ai` gives (`../drawWidget.ts`) and the API never does. It draws with the sample given, or the first of
`samples` the widget's match takes, and answers the picture as an image beside its text.

What the agent gets wrong (a widget that isn't valid, a file that isn't JSON, nothing published) is answered as an
error it reads, `{ text, isError: true }`, never thrown.
