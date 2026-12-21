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

**`service.ts`** gives each library's client, the open library's releases, what's live of a library, deploying and
restoring.

**`usePublish.ts`** checks the drafts, makes them the next release and puts it on Preview. The toast makes it live.

**`changes.ts`** says which widgets were added, changed and removed, and whether the theme, icons and layouts changed.

**`live.ts`** also says which parts besides widgets changed.

**`releaseShown.ts`** puts a release's changes in one list, and the app version it was made for against the one
installed now.

**`plugin.ts`** adds History and Publish to the toolbar, and History… and Discard changes to the widget menu. It marks
what's changed once what's live is read, gives `published` (whether the library has had a release), and adds a tour
step.

**`LibraryPublish.vue`** is for a page that edits part of a library but not its widgets. It reads what's changed
since what's live from the server as it opens, and saves what the page hasn't saved yet first.

**`WidgetHistory.vue`** can put one version back.

**`DraftLive.vue`** says whether the widget is live, changed or not live, and shows its versions (`WidgetHistory`).

**`LibraryReleasing.vue`** also has an alert naming each build installed at the library's apps, and what it can't draw
of them (`buildIssues`).

**`ChannelSteps.vue`.** Publish and Make it live are off for whoever can't call their routes.

**`ReleaseList.vue`.** A release's menu makes it live, puts it on Preview or restores it. Each item is there only for
whoever can call its route.

**`ReleasePanel.vue`.** Restore, Preview and Make it live are each off for whoever can't call them, saying who can
(`cantRestore`, `cantDeploy`).
