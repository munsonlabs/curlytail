# webviews/src/studio

| File                  | What it is                                                                                                                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `webviews.ts`         | `webviewsService(host)`: `list`, `webviewOf`, `workspaceFor`, `pageLookOf` and `releaseParts` (`webviewParts`, from `../parts.ts`); `pageOf`, a page on a channel, and `pageDrafts`, what it's posted on the drafts |
| `webviewCover.ts`     | `coverOf`, what a webview's card draws, and `statusOf`, whether it's started and live                                                                                                                               |
| `WebviewsPage.vue`    | The Webviews tab: a card for each webview, started the first time it's opened                                                                                                                                       |
| `WebviewOverview.vue` | A webview's page on its overview (`library-overview`), on the drafts the overview draws                                                                                                                             |
| `WebviewPreview.vue`  | The page framed at a screen's width in pegboard's `StageFrame`, on the drafts, posted them as they change, or a channel; in `select`, what a click lands on picked                                                  |
| `webviewPage.ts`      | `webviewPage(page)`, the editor's plugin on a webview's library: the Page panel, and `webviewPage`, the service it reads                                                                                            |
| `PagePanel.vue`       | The Page panel: the page beside the editor, on the editor's drafts as they're edited, a widget picked there opened                                                                                                  |
