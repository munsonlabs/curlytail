# releases/src/channels

The `./channels` entry (`index.ts`): what an app's page draws what's published with. It imports nothing of the studio.

| File                | What it is                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `loaders.ts`        | `createChannelLoader`: a library's channel, or a webview's, from the studio at an address                          |
| `drafts.ts`         | `createDraftsLoader`: a library's drafts, as the studio framing the page posts them                                |
| `installed.ts`      | `useInstalledLibrary`, and the install beside the page it reads                                                    |
| `webview.ts`        | `useWebview`, a webview's page and its parts; `webviewStudio`; `webviewPageAt`                                     |
| `WebviewPart.vue`   | One of the page's widget parts, by its name (`data-part`), drawn on its data                                       |
| `WebviewLayout.vue` | One of the page's layout parts, by its name (`data-part`), laying out its items                                    |
| `picking.ts`        | `listenForPicking`, a framed page saying what a click lands on, or what's at a point; on drafts its parts outlined |

- `drafts.ts` takes each edit as it's posted, and gives the drafts in a published library's loader's shape.
- `installed.ts` reads which library and studio a page reads from the install beside it (`installedSettings`,
  `studioAsked`). `driftOf` says when what's live was made for another build. The install's `app.json` is read once
  for each address (`readInstall`), so a page can start reading it before it knows its library.
- `useWebview` reads its parts on a channel or the drafts, and provides them to `<WebviewPart>` and `<WebviewLayout>`.
