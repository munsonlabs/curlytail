# releases/src/studio

The module's studio part, which `../studio.ts` puts together. Each part is loaded as it's drawn. A control is off for
someone whose role doesn't reach the route it calls, and says who can (`host.access.whyNotCall`, by `RELEASES_PATHS`).

| File                   | What it is                                                                             |
| ---------------------- | -------------------------------------------------------------------------------------- |
| `service.ts`           | `releasesService(host)`, the `releases` service                                        |
| `usePublish.ts`        | Publishing a library from wherever it's asked for                                      |
| `usePublishState.ts`   | Where the drafts stand for every Publish: what's changed since live, and Preview's     |
| `changes.ts`           | What's changed since what's live; `discardable`, what Discard changes would put back   |
| `live.ts`              | Each draft against what's live, for the overview's Drafts step and the pills           |
| `releaseShown.ts`      | A release as a row and its details show it                                             |
| `draftHistory.ts`      | How a snapshot of the drafts differs from them now, and that as a sentence             |
| `plugin.ts`            | `releasesPlugin`, the editor's plugin                                                  |
| `PublishPopover.vue`   | Publish and what it opens: what's changed since what's live, and a note                |
| `PublishButton.vue`    | Publish in the editor, from what it has open                                           |
| `LibraryPublish.vue`   | Publish in the layout editor (`layout-trailing`), from what the server has             |
| `HistoryButton.vue`    | History in the editor's toolbar                                                        |
| `WidgetHistory.vue`    | A widget's published versions in a slideover, each against its draft                   |
| `LivePills.vue`        | What's live, on the overview (`library-pills`), read before it's drawn                 |
| `LibraryChannels.vue`  | What's on each channel, on a library's card on home (`library-card`)                   |
| `DraftLive.vue`        | On a widget's card on the overview (`draft-card`): whether it's live, and its versions |
| `LibraryReleasing.vue` | The drafts on their way to readers, on the overview (`library-overview`)               |
| `ChannelSteps.vue`     | The drafts, Preview and Live, each with the one thing to do next                       |
| `ReleasesPage.vue`     | The Releases page: releases, deploys or the drafts' history                            |
| `ReleaseList.vue`      | Every release in a table, one opened beside it                                         |
| `ReleasePanel.vue`     | One release's details, with Restore, Preview and Make it live                          |
| `DeployList.vue`       | Every deploy, by channel, an earlier one gone back to                                  |
| `DraftHistory.vue`     | The drafts' snapshots, what restoring one would change, and Undo                       |

- `plugin.ts` adds History and Publish to the toolbar, History… and Discard changes to the widget menu, and a tour step.
- `LibraryPublish.vue` is for a page that edits part of a library but not its widgets. It reads what's changed from the
  server as it opens, and saves what the page hasn't saved yet first.
- `LibraryReleasing.vue` also names each build installed at the library's apps and what it can't draw (`buildProblems`).
- A control, or a menu item, is there or on only for whoever can call its route (`cantRestore`, `cantDeploy`).
