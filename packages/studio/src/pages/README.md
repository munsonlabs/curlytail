# studio/src/pages

The studio's own pages; every other is a module's.

| File                      | What it is                                                                                          |
| ------------------------- | --------------------------------------------------------------------------------------------------- |
| `HomePage.vue`            | `/`: the greeting, each module's ask box, and every library as a card                               |
| `welcome.ts`              | `welcomeFor(welcome, hour)`, the home page's heading and line                                       |
| `cover.ts`                | `coverOf(summary, appSamples)`, what a library's card draws                                         |
| `OverviewPage.vue`        | `/libraries/<library>`: a library's overview, its drafts as cards                                   |
| `overview.ts`             | The overview's helpers: drafts grouped, retired blocks summed up, the overview as it was left       |
| `ThemePage.vue`           | `/libraries/<library>/theme`: the library's look for every widget, and its fonts                    |
| `theme.ts`                | `previewWidgets(drafts, samples)`, the widgets the Theme page draws; `changedTokens(before, after)` |
| `takenLook.ts`            | `takenLook(vars, updates, template, picks)`: the template's look as a library takes it              |
| `SamplesPage.vue`         | `/libraries/<library>/samples`: its feeds, a `FeedRow` each, and its pasted samples                 |
| `SettingsPage.vue`        | `/settings`: Branding, each module's settings, the addresses, Deleted libraries, and the API        |
| `settings.ts`             | `addressRows({ pageUrl })`, the live page's address row                                             |
| `LibrarySettingsPage.vue` | `/libraries/<library>/settings`: Sharing, then each module's `library-settings` part                |
| `ApiPage.vue`             | `/settings/api`: the server's routes and each module's, every route a request to copy               |
| `apiReference.ts`         | `curlFor(route, { base, library, locked })`, a route as `curl`; `addressOf`                         |
| `EditorPage.vue`          | `/edit/<library>/<widget>`: `<CurlytailStudio>` on the library's drafts                             |

**Home.** The greeting comes in with pegboard's `PageHero`. Under it is each module's `home-ask` part, for whoever can
change a listed library, though not in a studio with no libraries yet. An `AskSkeleton` keeps its room from the first
paint while its code comes in. Every library from the server's one summary is a `LibraryCard`, drawn by its first
widget, in the order picked (recent or by name). They're four across on a wide screen (`CardGrid`), with the cards'
shapes on the same grid (`CardGridSkeleton`) until the list's in. New library is there too, with its card after the rest (`AddCard`).

**`welcome.ts`.** The studio's own welcome (its branding's) wins, with `{greeting}` as the greeting for the time of day.
Without one, it's the greeting.

**`cover.ts`.** A card draws its library's first widget a sample takes (its own samples, else its app's), on that
sample, in its look.

**The overview** (`DashboardPage.vue`) sits under the library's name (pegboard's `PageHero`, gliding from its card).

- Each module's `library-ask` part changes its drafts and look (`v-model`). Its `library-overview` parts sit over the
  drafts.
- Its pills (how many widgets, and each module's `library-pills` part) come in together in a `<Suspense>`. A pill reads
  what it says before it's drawn. They stay on one line, scrolling sideways where it's too long.
- Each draft is a `DraftCard` in pegboard's `CardGrid`, widgets then components, with each module's `draft-card` part.
  While a draft has no sample to draw, the module's `draft-card-empty` part shows. A click opens the editor on it.
- While it loads, `OverviewSkeleton` draws its shape. Apply template adds what it hasn't got of its app's, each a copy
  knowing where it came from (core's `copyFromTemplate`).
- Each copy the app's build has changed the template widget of (core's `templateUpdate`) is marked on its card.
  **Update**, on a copy left as it was, saves the template's widget as the draft and its new base, with Undo in its
  toast; it's off for whoever can't save the drafts, saying who can. One whose template widget is gone says "No longer
  in the template".
- An edited copy has **Review**, opening the editor's `TemplateReview`. What it saves replaces the draft, with Undo in
  its toast. Anyone can look; whoever can't save the drafts finds its actions off, saying who can.
- A pill counts what the template has changed across the widgets, the layouts and the look (`useTemplateUpdates`). It
  opens a menu of each, the one place to bring them all up to the template's. A widget or layout left as it was
  updates in a click, and an edited one opens `TemplateReview`. The look updates in a click where the library set none
  of the tokens the template changed, and opens `LookReview` (`../components/`) where it set one. Each saves with Undo
  in its toast, and what saves is off for whoever can't save the drafts, saying who can.
- When drafts use blocks the kit has retired (core's `retiredUses`), it says how many. A menu lists each use, opening
  the editor on its block. Update to the kit saves the drafts as core's `updateToKit` brings them up, and its tooltip
  and toast say what it changes.
- Coming back, it's drawn as it was left, then brought up to date.

**`dashboard.ts`.** `draftGroups(drafts)` puts widgets then components. `retiredSummary(uses)` is what the retired
blocks' button says, and a line for each use. `changedCount` is how many copies the template has changed, and
`templateUpdatesLabel` what the pill says. `overviewSeen` and `rememberOverview` keep each library's overview as it was
left, while the studio's open.

**`useTemplateUpdates.ts`** is the overview's part of what the template has changed: the widgets' and layouts' updates
(the editor's `templateUpdates`), the look's (core's `lookUpdates`, against the library's `GET …/theme/template`), the
count, the menu, and the saves. A save writes only what it changes (the drafts, layouts, look or the template's look it
took), and Undo writes them back.

**The Theme page** edits the look with `ThemeTokens`, saved as it changes, beside the library's fonts. Its widgets are
drawn with it on a sample each (`previewWidgets`: each widget a sample's for, in the library's order). Narrower than
1024px, it shows one or the other, switched above them. It has undo and redo (⌘Z), Discard changes and Back to the
kit's.

The template's look is the kit's (core's `kitLook`). A library started from the template takes it, kept beside its own
values (`PUT …/theme/template`). When a later build of the app changes it, the Theme page says how many tokens changed.

- A token the library never set already follows the template's, so **Update** takes the template's look in a click.
- Where the library set one, **Review** opens `LookReview`, the template's beside the library's, kept or taken one by
  one. A token taken is no longer the library's own, so it follows the template's.
- Taking it is one step that undo takes back, the look and the template's look it took together.

**The Samples page** reads its feeds again each time it opens. The samples are JSON to paste over, kept with the
library, and the kit's can come back.

**Settings.** Each module's `settings` part is given `name`, its module's, to save under. The addresses the studio opens
what's published at are the feed's, then each module's `addressRows`. In `settings.ts`, the feed's row says what it's
built with, and what's wrong with one typed is sitereader's `webAddressProblem`. Sharing shows for a library's
publishers, where there are roles.

**The API page** lists the server's routes (`SERVER_ROUTES`) and each module's, a table each, and each route opens to a
request to copy. `curlFor` fills in a route's parts, and a locked one sends `$CURLYTAIL_TOKEN`.

**The editor** (`EditorPage.vue`) opens on the library's drafts, look and icon set, kept in step with the server.

- The open widget is in the address (the first, when it's opened on the library alone), and a node of it to pick
  (`?node=`).
- It's given each module's plugin, and the library's fonts and images as services.
- Its skeleton shows until the drafts, look and icons are in. Then, in a `<Suspense>`, it waits for the plugins' parts
  in its bars and panels, so none widens a bar once it's drawn.
- A failed save is `SaveProblem`, with Try again.
