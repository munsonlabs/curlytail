# ai/src/mcp

The tools `curlytail-ai mcp` gives an agent, given by the API's `/mcp` (the server part's `mcp`), as the person its
token names. Nothing here needs Node.

| File          | What it is                                                                                     |
| ------------- | ---------------------------------------------------------------------------------------------- |
| `apiTools.ts` | `apiTools(context, modules)`: `../node/agent/`'s `kitTools` and `studioTools`, for one library |

- **One library a connection.** `/mcp/<library>` has the kit its app's build says it draws (the `builds` service's
  `kitAt`), with the blocks its extensions add (`extensions`' `blocksOf`), as a release checks it. Bare `/mcp` has only
  `list_libraries`, to find which to connect to.
- **The studio** is the person's: the libraries `sharing` lets them see, and the connected one's drafts, kept as the
  studio keeps them. Another library is refused in a sentence naming where to connect.
- **Drafts saved** carry the revision read in the same call, so a save the studio made between that read and the write
  is a 409, not lost. Each request makes its tools anew, so a `list_drafts` called earlier sets no revision.
- **Each tool's role** is held here, in `apiTools`' `atLeast`: `save_draft` needs an editor, `publish` and `make_live`
  a publisher. The `releases` service checks no role. `make_live` is offered only to a publisher.
- **Without the releases module**, `publish` and `make_live` answer that nothing is published here.
- **No files.** The API has none, so `edit_widget` and `validate_widget` take a widget, never a `path`.
