# studio/src/pages

The studio's own pages; every other is a module's. What each shows a person: in the docs,
[The studio as an app](https://curlytail-docs.pages.dev/studio-package/the-studio/the-app).

| File                      | What it is                                                                                          |
| ------------------------- | --------------------------------------------------------------------------------------------------- |
| `HomePage.vue`            | `/`: the greeting, each module's ask box, and every library as a card                               |
| `welcome.ts`              | `welcomeFor(welcome, hour)`, the home page's heading and line                                       |
| `cover.ts`                | `coverOf(summary, appSamples)`, what a library's card draws                                         |
| `DashboardPage.vue`       | `/libraries/<library>`: a library's overview, its drafts as cards                                   |
| `dashboard.ts`            | The overview's helpers: drafts grouped, retired blocks summed up, the overview as it was left       |
| `ThemePage.vue`           | `/libraries/<library>/theme`: the library's look for every widget, and its fonts                    |
| `theme.ts`                | `previewWidgets(drafts, samples)`, the widgets the Theme page draws; `changedTokens(before, after)` |
| `takenLook.ts`            | `takenLook(vars, updates, template, picks)`: the template's look as a library takes it              |
| `SamplesPage.vue`         | `/libraries/<library>/samples`: its feeds, a `FeedRow` each, and its pasted samples                 |
| `SettingsPage.vue`        | `/settings`: Branding, each module's settings, the addresses, Deleted libraries, and the API        |
| `settings.ts`             | `addressRows({ feedUrl })`, the feed's address row                                                  |
| `LibrarySettingsPage.vue` | `/libraries/<library>/settings`: Sharing, then each module's `library-settings` part                |
| `ApiPage.vue`             | `/settings/api`: the server's routes and each module's, every route a request to copy               |
| `apiReference.ts`         | `curlFor(route, { base, library, locked })`, a route as `curl`; `addressOf`                         |
| `EditorPage.vue`          | `/edit/<library>/<widget>`: `<CurlytailStudio>` on the library's drafts                             |

## Changing it

- **Module parts** are drawn at named places: `home-ask`, `library-ask`, `library-overview`, `library-pills`,
  `draft-card`, `draft-card-empty`, `settings` and `library-settings`. A place renamed here is renamed in every module.
- **Nothing moves as it loads.** `AskSkeleton`, `OverviewSkeleton` and `CardGridSkeleton` hold each part's room from the
  first paint. The overview's pills come in together in a `<Suspense>`, and the editor waits for the plugins' parts in
  its bars and panels, so none widens a bar once it's drawn.
- **The overview** is drawn as it was left (`overviewSeen`, `rememberOverview`), then brought up to date.
- **Template updates** (`useTemplateUpdates.ts`) save only what they change, and Undo writes those back. What saves is
  off for whoever can't save the drafts, saying who can
  ([Template updates](https://curlytail-docs.pages.dev/studio-package/the-studio/template-updates)).
- **The Theme page** takes the template's look as one undo step, the look and the template's look it took together.
- **Settings** gives each module's `settings` part its module's `name`, to save under. An address typed is checked by
  the sdk's `webAddressProblem`.
- **The API page** lists `SERVER_ROUTES` and each module's `routes`. A locked route's `curl` sends `$CURLYTAIL_TOKEN`.
- **The editor page** keeps the open widget in the address, and a node to pick as `?node=`.
