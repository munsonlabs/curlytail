# releases/src/studio

The module's studio part, `../studio.ts` putting it together. Each part is loaded as it's drawn.

| File                   | What it is                                                                                                                                                 |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `service.ts`           | `releasesService(host)`, the `releases` service: each library's client, the open library's releases, what's live of a library, deploying and restoring     |
| `usePublish.ts`        | Publishing a library from wherever: the drafts checked, made the next release, put on Preview, and made live from the toast                                |
| `changes.ts`           | What's changed since what's live: widgets added, changed and removed, the theme, icons and layouts; and `discardable`, what Discard changes would put back |
| `live.ts`              | Each draft against what's live, what the overview's Drafts step says, the pills, and which parts besides widgets changed                                   |
| `releaseShown.ts`      | A release as a row and its details show it: its changes in one list, the app version it was made for against the one installed now                         |
| `draftHistory.ts`      | How a snapshot of the drafts differs from them now, and that as a sentence                                                                                 |
| `plugin.ts`            | `releasesPlugin`, the editor's: History and Publish in the toolbar, History… and Discard changes in the widget menu, what's changed marked, a tour step    |
| `PublishPopover.vue`   | Publish and what it opens: what's changed since what's live, and a note                                                                                    |
| `PublishButton.vue`    | Publish in the editor, from what it has open                                                                                                               |
| `LibraryPublish.vue`   | Publish in the layout editor (`layout-trailing`), from what the server has, saving the page's own first                                                    |
| `HistoryButton.vue`    | History in the editor's toolbar                                                                                                                            |
| `WidgetHistory.vue`    | A widget's published versions in a slideover, each against its draft, one put back                                                                         |
| `LivePills.vue`        | What's live, on the overview (`library-pills`)                                                                                                             |
| `LibraryChannels.vue`  | What's on each channel, on a library's card on home (`library-card`)                                                                                       |
| `DraftLive.vue`        | On a widget's card on the overview (`draft-card`): live, changed or not live, and its versions (`WidgetHistory`)                                           |
| `LibraryReleasing.vue` | The drafts on their way to readers, on the overview (`library-overview`)                                                                                   |
| `ChannelSteps.vue`     | The drafts, Preview and Live, each with the one thing to do next                                                                                           |
| `ReleasesPage.vue`     | The Releases page: releases, deploys or the drafts' history                                                                                                |
| `ReleaseList.vue`      | Every release in a table, one opened beside it, made live, put on Preview or restored                                                                      |
| `ReleasePanel.vue`     | One release's details                                                                                                                                      |
| `DeployList.vue`       | Every deploy, by channel, an earlier one gone back to                                                                                                      |
| `DraftHistory.vue`     | The drafts' snapshots, what restoring one would change, and Undo                                                                                           |
