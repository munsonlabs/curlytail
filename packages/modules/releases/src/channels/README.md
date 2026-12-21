# releases/src/channels

The `./channels` entry (`index.ts`): what an app's page draws what's published with. It imports nothing of the studio.

| File                | What it is                                                                                |
| ------------------- | ----------------------------------------------------------------------------------------- |
| `loaders.ts`        | `createChannelLoader`: a library's channel, or a webview's, from the studio at an address |
| `drafts.ts`         | `createDraftsLoader`: a library's drafts, as the studio framing the page posts them       |
| `installed.ts`      | `useInstalledLibrary`, and the install beside the page it reads                           |
| `webview.ts`        | `useWebview`, a webview's page and its parts; `webviewStudio`; `webviewPageAt`            |
| `WebviewPart.vue`   | One of the page's widget parts, by its name, drawn on its data                            |
| `WebviewLayout.vue` | One of the page's layout parts, by its name, laying out its items                         |
| `picking.ts`        | `listenForPicking`, a framed page saying what a click lands on; `pickedAt`                |

**`drafts.ts`** takes each edit as it's made, and gives the drafts in a published library's loader's shape.

**`installed.ts`** reads the install beside the page (`installAt`, `installedApp`), and which library and studio it
reads from (`installedSettings`, `studioAsked`). `driftOf` says when what's live was made for another build.

**`webview.ts`.** `useWebview` reads its parts on a channel or the drafts, and provides them to `<WebviewPart>` and
`<WebviewLayout>`. `webviewStudio` is the studio its install names. `webviewPageAt` is where the app opens a webview's
page.

**`picking.ts`.** `listenForPicking` tells a framed page the pointer's mode, and on `select` it says what a click landed
on. `pickedAt` is the widget and node an element is in.
