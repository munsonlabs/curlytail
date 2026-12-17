# webviews/src/studio

| File                  | What it is                                                                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `webviews.ts`         | `webviewsService(host)`: `list`, `webviewOf`, `workspaceFor` and `releaseParts`; `webviewLibrary`, `missingParts`, `keptPartsOf`, and `pageOf`, a page on a channel |
| `webviewCover.ts`     | `coverOf`, what a webview's card draws, and `statusOf`, whether it's started and live                                                                               |
| `WebviewsPage.vue`    | The Webviews tab: a card for each webview, started the first time it's opened                                                                                       |
| `WebviewOverview.vue` | A webview's page on its overview (`library-overview`)                                                                                                               |
| `WebviewPreview.vue`  | The page framed at a screen's width in pegboard's `StageFrame`, on a channel; in `select`, what a click lands on picked                                             |
| `webviewPage.ts`      | `webviewPage(page)`, the editor's plugin on a webview's library: the Page panel, and `webviewPage`, the service it reads                                            |
| `PagePanel.vue`       | The Page panel: the page beside the editor, a widget picked there opened                                                                                            |
