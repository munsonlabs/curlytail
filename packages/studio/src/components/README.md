# studio/src/components

The parts the studio's own pages are made of, each drawn with pegboard's parts as they are.

| File                    | What it is                                                                                                      |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- |
| `LibraryCard.vue`       | A library on the home page, as pegboard's `PreviewCard`                                                         |
| `AskSkeleton.vue`       | An ask box's shape while its module's code comes in, so nothing moves when it arrives                           |
| `OverviewSkeleton.vue`  | A library's overview while it loads, its shape so nothing moves when it arrives                                 |
| `NewLibraryModal.vue`   | New library, in pegboard's `NameIdModal`                                                                        |
| `LookReview.vue`        | The template's changed look against the library's: each token it set beside the template's, kept or taken       |
| `LibraryFonts.vue`      | A library's fonts on its Theme page                                                                             |
| `FontFaceRow.vue`       | One uploaded font file: its family, weight and style, corrected here (`change`) or taken away (`remove`)        |
| `fontStacks.ts`         | `FONT_USES`, the font tokens a family can go on; `stackWith`, a token's stack with a family first; `usesFamily` |
| `FeedRow.vue`           | One feed on the Samples page: its label and address, how many stories it gave, or why it didn't load            |
| `BrandingSettings.vue`  | Settings → Branding: the studio's name, welcome, accent, logo and paw                                           |
| `brandingForm.ts`       | Between the branding form and what's kept, what's wrong with a part, and a hint on the accent                   |
| `LibrarySharing.vue`    | Settings → Sharing: who sees the library, and at which role                                                     |
| `sharing.ts`            | `ROLE_ITEMS`, the roles to pick from; `withShare` and `withoutShare`, a library's access changed                |
| `DeletedLibraries.vue`  | Settings → Deleted libraries: the server's trash, a `DeletedLibraryRow` each                                    |
| `DeletedLibraryRow.vue` | One deleted library: when it went, when it goes for good, and Restore                                           |
| `restoreLibrary.ts`     | `useRestoreLibrary()`, bringing a library back and saying so                                                    |
| `newLibrary.ts`         | What's said of a new library's id and its app's address, and of how it starts                                   |
| `CurlytailPaw.vue`      | Curlytail's own paw, drawn as its mark is, in the text's colour                                                 |
| `svgMark.ts`            | `svgMark(svg)`, a pasted SVG as a mark component (`SvgMark.vue`)                                                |
| `SvgMark.vue`           | A pasted SVG, cleaned by core's `cleanSvg` before it's drawn                                                    |
| `svgAspect.ts`          | `svgAspect(svg)`: an SVG's proportions from its `viewBox`, else its `width` and `height`, else square           |

## Changing it

- `LibraryCard`'s name glides into the overview's title as the page changes, by its view transition name
  (`library-<id>`).
- Deleting a library sends it to the server's trash, with Undo on the toast. `useRestoreLibrary()` is made with its
  component, so a toast's Undo still works once the card has gone.
- `OverviewSkeleton` draws an ask box and a status card only where a module has a `library-ask` or `library-overview`
  part, so the skeleton matches the page it stands for.
- `NewLibraryModal` asks where the library's app is installed only when the `app` service can say.
- `LookReview` is off until every token the library set is picked, and for whoever can't save the look.
- Branding saves for everyone. A part left empty isn't kept, so the next source of it shows.
- `LibrarySharing` saves each change as it's made, and puts the list back when the API refuses one.
- `SvgMark` keeps the SVG's own proportions (`svgAspect.ts`) while DOMPurify loads, so nothing around it moves.
