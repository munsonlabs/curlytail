# webviews/src/studio

| File                  | What it is                                                                                   |
| --------------------- | -------------------------------------------------------------------------------------------- |
| `webviews.ts`         | `webviewsService(host)`, the `webviews` service; `pageOf` and `pageDrafts`                   |
| `webviewCover.ts`     | `coverOf`, what a webview's card draws, and `statusOf`, whether it's started and live        |
| `WebviewsPage.vue`    | The Webviews tab: a card for each webview, and Start                                         |
| `WebviewOverview.vue` | A webview's page on its overview (`library-overview`), on the drafts the overview draws      |
| `WebviewPreview.vue`  | The page in its overview: on Drafts or a channel, on a phone or a tablet                     |
| `WebviewPage.vue`     | The page on a device, fitted: its drafts posted, a click picked, blocks dropped and moved    |
| `usePageDrop.ts`      | A block dragged over the page, from Insert or on the page itself, marked and dropped         |
| `pageChannels.ts`     | Where a page can be looked at: Drafts, Preview, Live                                         |
| `webviewPage.ts`      | `webviewPage(page)`, the editor's plugin on a webview's library                              |
| `PageButton.vue`      | The editor's Page button, popping the page out beside the editor in pegboard's `DevicePanel` |

**`webviews.ts`.** The service has `list`, `webviewOf`, `workspaceFor`, `readKeptParts`, `pageLookOf`, `releaseParts`,
`addressRows` and `aiOf`.

- `list` gives each page where the install has it, else Settings' address for it (`addressName`).
- `readKeptParts` keeps a layout part's widgets by its drafts' layout, as a release reads it: the editor's plugin asks.
- `releaseParts` is `webviewParts`, from `../parts.ts`.
- `addressRows` is Settings' row for each webview.
- `aiOf` is the webview's `ai`, which the AI lays over its app's for its library.
- `pageOf` gives a page on a channel, and `pageDrafts` what it's posted on the drafts.

**`WebviewsPage.vue`** draws each webview as pegboard's `PreviewCard`, in a `CardGrid`, its cover drawn on its stage,
and says whether it's live. A webview is started the first time it's opened. Start saves its first drafts. It's off for
whoever can't (`host.access.whyNotCall`), saying who can. Drafts that couldn't be read are `null`, not none, and offer
Try again, never Start.

**`WebviewPage.vue`** shows the page on the drafts, posting them as they change, or on a channel. In `select`, what a
click lands on is picked. A page saying it covers (`PAGE_READY`) is drawn edge to edge and told its device's safe area
(`SAFE_AREA_MESSAGE`, from pegboard's `safeAreaOf`). Given `drop` (`usePageDrop.ts`):

- A block dragged over the drafts meets a cover over the frame. The page is asked what's under the pointer
  (`POINT_MESSAGE`), and the answer marked with pegboard's `DropIndicator` and dropped there.
- A block dragged on the page itself, as it says (`MOVE_MESSAGE`), is marked and dropped the same way, and moves.

**`webviewPage.ts`** gives the editor's Page button after undo, folding into ⋯ as The page when the toolbar's short of
room, and `webviewPage`, the service it reads.

**`PageButton.vue`** pops the page out non-modal, so the editor beside it is still worked on. It opens a widget picked
on the page, and drops a block onto it through the `blockDrop` service, which visual editing (the inspector) gives.
The widths the page draws each widget at, on each device it's shown on, go to the editor's `drawnWidths`, for the
canvas to offer.
