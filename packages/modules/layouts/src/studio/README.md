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

What the pages do is in the docs: [The layout editor](https://curlytail-docs.pages.dev/studio-package/the-studio/layout-editor).

- A card is marked Never used when an earlier layout takes its pages (`shadowedLayouts`).
- A new layout is admitted and saved before it's opened.
- Discard changes keeps a template copy a copy (core's `keepingTemplate`). Update and Review of a template copy save
  at once, with Undo in the toast.
- For a viewer, what changes layouts is off through `DisabledReason`, and a card with `cantChange` says why in its menu.
- `LayoutPage.vue` shows its skeleton until the layouts, drafts and look are in, then waits in a `<Suspense>` for the
  parts in its bars, so no cell grows and no bar widens once it's drawn. Whoever can't save layouts is sent back.
- `hasLayouts` says whether a library has the tab: every app's does, and a webview's when its page has layouts.
