# layouts/src/studio

The module's pages, each `lazy`, loaded as it's drawn. What changes a library's layouts saves them
(`PUT /api/libraries/:library/layouts`). So for whoever that route refuses (`host.access.whyNotCall`), it's off, saying
who can, and the editor isn't opened.

| File              | What it is                                                                         |
| ----------------- | ---------------------------------------------------------------------------------- |
| `LayoutsPage.vue` | A library's Layouts page: its layouts as cards, in the order they're tried         |
| `LayoutCard.vue`  | A layout's card, pegboard's `PreviewCard`                                          |
| `LayoutPage.vue`  | `<LayoutEditor>` on one layout, saved as it changes with `useLayouts`              |
| `layouts.ts`      | `usedWhen`, which pages a layout is for; `moved`; `newLayout`, a lead and the rest |
| `liveLayouts.ts`  | `useLiveLayouts(host, library)`, a layout as readers have it; `hasLayouts`         |

**`LayoutsPage.vue`.** Its header is centred. The ask box goes at the top when a module gives one (the `layouts-ask`
place), with room for its starters, and is told `cantChange`.

- The cards are pegboard's `CardGrid`. Each can be moved earlier or later, or deleted.
- A card is marked Never used when an earlier layout takes its pages (`shadowedLayouts`).
- Where a module publishes layouts (`releases`), a card says it's changed since live, and Discard changes puts it back.
- New layout is in the header and on the card after them (`AddCard`). The new layout is admitted and saved before it's
  opened.
- Apply template adds the app's layouts, each a copy knowing where it came from.
- A copy the app's build has changed the template layout of (the editor's `templateUpdates`) is marked on its card.
  One left as it was has Update, and one edited has Review, the editor's `TemplateReview`. Either saves at once, with
  Undo in its toast. Discard changes keeps a copy a copy (core's `keepingTemplate`).
- For a viewer, New layout, Apply template and Update are off through `DisabledReason`. The card after them and the empty
  state's buttons aren't drawn.

**`LayoutCard.vue`** draws the layout's slots small on a page (the editor's `LayoutSketch`), growing a little as the
card's pointed at. Its name opens it.

- It shows which pages it's for, how many slots, where it stands against its template layout (`status`), its variants
  and its number. The page's `actions` go in its foot.
- When it's `changed`, it says Changed since live and has Discard changes.
- Where it's `editable`, it can be moved and deleted. Discard changes and Delete are each asked twice
  (`useConfirmItem`).
- With `cantChange`, opening, moving, discarding and deleting are off, and the menu ends with why.

**`LayoutPage.vue`** draws the layout with the library's kit in its look, its samples, its drafts and its app's context.

- It shows its skeleton until the layouts, the drafts and the library's look are in. Then, in a `<Suspense>`, it waits
  until the parts in its bars are in and have read what they draw, so no cell grows and no bar widens once it's drawn.
- It has the `layout-top` and `layout-trailing` places. Before them, for a layout changed since what's live, is Discard
  changes, undone as any edit is.
- Whoever can't save layouts is sent to the Layouts page.

**`layouts.ts`.** `usedWhen` says it in a line, in `describeTest`'s words. `moved` gives the layouts with one moved
earlier or later.

**`liveLayouts.ts`.** `useLiveLayouts` is for a layout changed since what's live, where a module publishes layouts
(`releases`). `hasLayouts` says whether a library has the tab: every app's does, and a webview's does when its page has
layouts.
