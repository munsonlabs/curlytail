# editor/src/page

The frame every page of a studio shares, a module's too, so a module's page looks like the studio's own. Each is drawn
with pegboard's parts as they are; what's here is how a studio puts them together.

| File                 | What it is                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------ |
| `AppPage.vue`        | A page: its crumbs, title, description, `aside` and content, at the width every page has               |
| `pageActions.ts`     | `providePageActions(element)` and `usePageActions()`: where the header keeps a page's actions          |
| `AppMark.vue`        | The studio's mark: the one it's given, else its host's, else Curlytail's own                           |
| `CurlytailPaw.vue`   | Curlytail's own paw, drawn as its mark is, in the text's colour                                        |
| `svgMark.ts`         | `svgMark(svg)`, a pasted SVG as a mark component (`SvgMark.vue`)                                       |
| `SvgMark.vue`        | A pasted SVG, cleaned by core's `cleanSvg` before it's drawn                                           |
| `svgAspect.ts`       | `svgAspect(svg)`: an SVG's proportions from its `viewBox`, else its `width` and `height`, else square  |
| `DraftCard.vue`      | A widget as a card (pegboard's `PreviewCard`), drawn small on a sample it takes                        |
| `LayoutSketch.vue`   | A layout's slots drawn small on a page, as a layout's card and a review show it                        |
| `TemplateReview.vue` | An edited copy against its changed template widget or layout: each side's changes, the clashes, a pick |
| `sampleFor.ts`       | `sampleFor(samples, widget)`: the sample a widget is drawn on                                          |
| `look.ts`            | `libraryKit` and `readLibraryLook`: a library's kit in its look                                        |
| `EditorSkeleton.vue` | An editor opening: pegboard's `EditorSkeleton` with the studio's mark                                  |
| `LoadError.vue`      | Why a library's page has nothing to show, in pegboard's `LoadError`                                    |
| `PhonePreview.vue`   | An app's page in pegboard's `DeviceFrame`, inside iOS's or Material's chrome                           |
| `template.ts`        | An app's template, `{ widgets, layouts, theme }`, brought up, added to a library and compared with it  |

**`AppPage.vue`.** Its crumbs are a `BaseBreadcrumb`, and its title and description a `DashboardPageHeader` (`centred`
when it says). Its `actions` go in the header's place for them when the frame gives one (`providePageActions`), else
beside its title.

**`AppMark.vue`** draws the mark it's given (`mark`), else its host's branding's. While it isn't known yet (`null`),
it's an empty space its size. Else it's Curlytail's own (`CurlytailMark.vue`).

**`CurlytailPaw.vue`** is the studio's paw when neither its settings, what it's given, nor its app gives one.

**`SvgMark.vue`** draws in the text's colour where the SVG says `currentColor`. It's a block filling its room, kept in
the SVG's own proportions (`svgAspect.ts`) while DOMPurify comes in, so nothing around it moves when it's drawn.

**`DraftCard.vue`** is drawn with the kit it's given, on the first of `samples` it takes (`sampleFor.ts`). A component
is drawn with its props' examples. It shows the widget's name (which opens it), its id, a `status` and the page's
`actions`. It's drawn once it's near the screen (`useNear`), and is a `BaseEmpty` when no sample takes it.

**`sampleFor.ts`** gives the first sample the widget's match takes. For a component it's the first sample, since it
draws with its props' defaults.

**`look.ts`.** `libraryKit(kit, { look, vars, icons })` puts a library's kit in its look: the look it follows, then its
own vars, then its icon set. `readLibraryLook(client, library)` reads its vars and icons together, `{}` for either it
hasn't got.

**`EditorSkeleton.vue`.** In its `#body` (`BaseSkeleton`s) is a widget's card, or a layout's seven slots, three
across. Its bars show at once when it's `following` another page.

**`LoadError.vue`.** Either there's no such library, with the way back to every library, or no answer from the server,
with Try again (`retry`).

**`PhonePreview.vue`** draws in the studio's light or dark.

**`template.ts`.** `templateOf(app)` brings the template's widgets and layouts up to the version this Curlytail reads,
and gives its `theme`, the kit's look (core's `kitLook`). `missingFromTemplate` and `withTemplate` add only what a
library hasn't got.

- `startLibrary` gives a new library copies of the template's widgets and layouts, each knowing where it came from
  (core's `copyFromTemplate`), and the template's look as it takes it (`saveThemeTemplate`). From scratch it gets
  nothing.
- `templateUpdates(items, template)` answers what a build's template has changed of each copy, by its id, widget or
  layout alike. `templateStatus` says it on a card (Template updated, or No longer in the template), and
  `changedTemplate(updates, item, edited)` answers the template's now of a copy left as it was (or edited).

**`TemplateReview.vue`** is a dialog over the page that opens it, for a widget or a layout alike. It reads the copy
against the template's now with core's `compareWithTemplate` (`compareLayoutWithTemplate` for a layout).

- It shows the template's now, the copy and the merge side by side: a widget drawn on its first sample
  (`sampleFor`), a layout as its sketch (`LayoutSketch`).
- Under them are what each side changed, and a pick for each clash (`BaseRadioGroup`). Under those, the merge against
  the copy, as a `LineDiff`.
- **Take the template's** asks twice, **Keep mine** keeps the copy on the template's now, and **Merge** is off until
  every clash is picked and the merge would draw. Each emits `save` with what to save and a sentence for the toast.
- With `cantEdit`, the picks and the three are off, saying why.

**`LayoutSketch.vue`** draws each slot at its desktop width and height, a hidden one outlined.

A save that failed is pegboard's `SaveProblem` (Try again, with `useSynced`'s `retry`). Naming something new is its
`NameIdModal`, and a toast is its `useNotify`, each used as it is.
