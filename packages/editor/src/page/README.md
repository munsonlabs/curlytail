# editor/src/page

The frame every page of a studio shares, a module's too, so a module's page looks like the studio's own. Each is drawn
with pegboard's parts as they are; what's here is how a studio puts them together.

| File                   | What it is                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------ |
| `AppPage.vue`          | A page: its crumbs, title, description, `aside` and content, at the width every page has               |
| `pageActions.ts`       | `providePageActions(element)` and `usePageActions()`: where the header keeps a page's actions          |
| `AppMark.vue`          | The studio's mark: the one it's given, else its host's, else Curlytail's own                           |
| `CurlytailMark.vue`    | Curlytail's own mark, which `AppMark` draws when neither it nor its host is given one                  |
| `DraftCard.vue`        | A widget as a card (pegboard's `PreviewCard`), drawn small on a sample it takes                        |
| `LayoutSketch.vue`     | A layout's slots drawn small on a page, as a layout's card and a review show it                        |
| `TemplateReview.vue`   | An edited copy against its changed template widget or layout: each side's changes, the clashes, a pick |
| `sampleFor.ts`         | `sampleFor(samples, widget)`: the sample a widget is drawn on                                          |
| `look.ts`              | `libraryKit` and `readLibraryLook`: a library's kit in its look                                        |
| `StudioSkeleton.vue`   | An editor opening: pegboard's `EditorSkeleton` with the studio's mark                                  |
| `LibraryLoadError.vue` | Why a library's page has nothing to show, in pegboard's `LoadError`, with a way to every library       |
| `template.ts`          | A library's copies compared with its app's template: what changed in it, and what it hasn't got        |

## Changing it

- Each part is pegboard's as it is. What's here is only how a studio puts them together, so a module's page looks like
  the studio's own.
- `AppPage`'s `actions` go in the header's place for them when the frame gives one (`providePageActions`), else beside
  its title.
- `DraftCard` is drawn once it's near the screen (`useNear`), on the first sample its match takes (`sampleFor.ts`). A
  component takes the first sample, since it draws with its props' defaults.
- `TemplateReview` reads a copy against the template's now with core's `compareWithTemplate`.
- A failed save is pegboard's `SaveProblem`, naming something new its `NameIdModal`, and a toast its `useNotify`.
