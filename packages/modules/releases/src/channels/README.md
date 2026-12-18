# releases/src/channels

The `./channels` entry (`index.ts`): what an app's page draws what's published with. It imports nothing of the studio.

| File                | What it is                                                                                                                                                                                                                        |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `loaders.ts`        | `createChannelLoader`: a library's channel, or a webview's, from the studio at an address                                                                                                                                         |
| `drafts.ts`         | `createDraftsLoader`: a library's drafts as the studio framing the page posts them, each edit as it's made, in a published library's loader's shape                                                                               |
| `installed.ts`      | The install beside the page (`installAt`, `installedApp`), which library and studio it reads (`installedSettings`, `studioAsked`), drift (`driftOf`), and `useInstalledLibrary`                                                   |
| `webview.ts`        | `useWebview`, a webview's page and its parts, on a channel or the drafts, provided to `<WebviewPart>` and `<WebviewLayout>`; `webviewStudio`, the studio its install names; `webviewPageAt`, where the app opens a webview's page |
| `WebviewPart.vue`   | One of the page's widget parts, by its name, drawn on its data                                                                                                                                                                    |
| `WebviewLayout.vue` | One of the page's layout parts, by its name, laying out its items                                                                                                                                                                 |
| `picking.ts`        | `listenForPicking`, a framed page told the pointer's mode and saying what a click on `select` landed on; `pickedAt`, the widget and node an element is in                                                                         |
