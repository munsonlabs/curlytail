# webviews/src/studio

| File                  | What it is                                                                              |
| --------------------- | --------------------------------------------------------------------------------------- |
| `webviews.ts`         | `webviewsService(host)`, the `webviews` service; `pageOf` and `pageDrafts`              |
| `webviewCover.ts`     | `coverOf`, what a webview's card draws, and `statusOf`, whether it's started and live   |
| `WebviewsPage.vue`    | The Webviews tab: a card for each webview, and Start                                    |
| `WebviewOverview.vue` | A webview's page on its overview (`library-overview`), on the drafts the overview draws |
| `WebviewPreview.vue`  | The page framed at a screen's width in pegboard's `StageFrame`                          |
| `webviewPage.ts`      | `webviewPage(page)`, the editor's plugin on a webview's library                         |
| `PagePanel.vue`       | The Page panel: the page beside the editor, on the editor's drafts as they're edited    |

**`webviews.ts`.** The service has `list`, `webviewOf`, `workspaceFor`, `pageLookOf`, `releaseParts` and `addressRows`.

- `list` gives each page where the install has it, else Settings' address for it (`addressName`).
- `releaseParts` is `webviewParts`, from `../parts.ts`.
- `addressRows` is Settings' row for each webview.
- `pageOf` gives a page on a channel, and `pageDrafts` what it's posted on the drafts.

**`WebviewsPage.vue`** draws each webview as pegboard's `PreviewCard`, in a `CardGrid`, its cover drawn on its stage,
and says whether it's live. A webview is started the first time it's opened. Start saves its first drafts. It's off for
whoever can't (`host.access.whyNotCall`), saying who can. Drafts that couldn't be read are `null`, not none, and offer
Try again, never Start.

**`WebviewPreview.vue`** shows the page on the drafts, posting them as they change, or on a channel. In `select`, what a
click lands on is picked. Given `drop`, a block dragged over the drafts meets a cover over the frame: the page is asked
what's under the pointer (`POINT_MESSAGE`), and the answer marked with pegboard's `DropIndicator` and dropped there. A
block dragged on the page itself, as it says (`MOVE_MESSAGE`), is marked and dropped the same way, and moves.

**`webviewPage.ts`** gives the Page panel, and `webviewPage`, the service the panel reads.

**`PagePanel.vue`** opens a widget picked on the page, and drops a block onto it through the `blockDrop` service, which
visual editing (the inspector) gives.
