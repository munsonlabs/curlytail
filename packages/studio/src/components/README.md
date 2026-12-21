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

**`LibraryCard.vue`.**

- Its cover is the library's first widget a sample takes, drawn small with its app's kit in its look, once it's near
  the screen.
- Its name opens the overview, and glides into the overview's title as the page changes (`library-<id>`).
- It shows the id, how many widgets, and each module's `library-card` part (given `library` and `summary`, what the
  module says of it).
- Its ⋯ menu goes to its widgets or the studio, or deletes it. Deleting asks twice (pegboard's `useConfirmItem`), and a
  toast says what it takes. The library then goes to the trash, with Undo on the toast.

**The skeletons.** `AskSkeleton` stands in pegboard's `PromptField` and `PromptStarters` (`loading`), with `starters`
across (half as many on a phone), laid out as the ask boxes are. It's on home under the greeting, and in
`OverviewSkeleton`. `OverviewSkeleton` draws, in order:

- a box to ask in and four things to start from, where a module has a `library-ask` part (`AskSkeleton`);
- three steps where one has a `library-overview` part (pegboard's `StatusCard`, loading, three across on a wide
  screen);
- then the cards (pegboard's `CardGridSkeleton`).

Given the library's name, it draws its head too (pegboard's `PageHero`, loading). The frame draws it while the
library's app is read.

**`NewLibraryModal.vue`** asks for a name, and makes the id from it. The id is refused, in a sentence, when it's taken or
isn't one.

- When the `app` service can say, it asks where the library's app is installed: it offers an address, reads the app
  there as it's typed, and says which is installed or why none is.
- It asks whether to start with that app's template, else the one built in.
- The library is then made, named its app, started, listed and opened on its overview.

**`LookReview.vue`** is a dialog over the overview and the Theme page. It's given core's `lookUpdates`.

- Each token the library set to something else is a pick between the template's now and the library's
  (`BaseRadioGroup`), with what the template's was.
- Each one it never set is listed, then and now, as it follows the template's already.
- **Update the look** is off, saying why, until every token it set is picked, and for whoever can't save the look. It
  emits `save` with the picks.

**`LibraryFonts.vue`** shows the app's own stylesheet's address, which is never published. Font files dropped in
(pegboard's `FileDrop`) get a `FontFaceRow` each, read from their names. Each family can go on the look's text or
headings (`use`), and the made stylesheet's address is there to copy.

**`BrandingSettings.vue`** edits the home page's heading and line, the accent with pegboard's `ColourField`, and the
logo and paw as SVGs, showing how they draw. It saves for everyone. A part left empty isn't kept, so the next source
shows. A refusal is the server's sentence.

In `brandingForm.ts`, `typedFrom` and `brandingFrom` go between the form and what's kept, `brandingProblems` says
what's wrong with a part, and `accentHint` warns when white text on the accent is hard to read.

**`LibrarySharing.vue`** is for a library's publishers, where there are roles. It sets everyone in the studio at their
own role, or not, and each person, domain, group or client the library is shared with at a role (pegboard's
`BaseSelect`). Each can be taken off, and another added. Each change saves as it's made; if the API refuses one, the list
goes back and says why. `withShare` puts a share in place of one naming the same.

**Deleted libraries.** `DeletedLibraries` reads the trash again as one's restored. `useRestoreLibrary()` is made with
its component, so a toast's Undo still works once the card has gone.

**`newLibrary.ts`.** `newLibraryProblem(id, libraries)` says why an id won't do. `cleanAddress`, `addressNote` and
`addressError` are what's said of the app's address as it's read. `startWithNote` says what starting with the template
or from scratch gives.
