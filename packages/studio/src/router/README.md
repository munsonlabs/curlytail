# studio/src/router

The studio's pages as routes, and how they're laid out in the header. The router names no module's page: each module's
`pages` are added as they're given.

| File             | What it is                                                                                                  |
| ---------------- | ----------------------------------------------------------------------------------------------------------- |
| `router.ts`      | `createStudioRouter(modules, history, shown)`, the studio's routes and each module's, kept to those shown   |
| `scrollFor.ts`   | Where a page opens: at its top, as it was, or where it was when going back                                  |
| `pageKey.ts`     | `pageKey(route)`, which changes for another page: another route, or another library                         |
| `libraryTabs.ts` | The tabs with no library open (`studioTabs`), a library's tabs (`libraryTabs`) and its menu (`libraryMenu`) |
| `shownPages.ts`  | Which pages the studio shows (`showsPage`), and the guard keeping it to them and its one library            |

**The routes.**

| Address                                             | Page                                                           |
| --------------------------------------------------- | -------------------------------------------------------------- |
| `/`                                                 | Home                                                           |
| `/settings`                                         | The studio's settings                                          |
| `/settings/api`                                     | Its API, under Settings so the Settings tab stays on           |
| `/libraries/<library>`                              | A library's overview (`overview`)                              |
| `/libraries/<library>/theme`, `samples`, `settings` | Its `theme`, `samples` and `library-settings`                  |
| `/edit/<library>/<widget>`                          | The editor                                                     |
| A module page's path                                | That page; one that `fills` the window is drawn with no header |
| Any other                                           | Home                                                           |

A module's page named as one of the studio's own throws a sentence.

**The pages shown.** A page is named by its route's name, as above, or a module page's `name`; a tab's the page it opens.

- With `pages`, only those are shown, and home too without a `library`. Embedded without `pages`, every one but the
  studio's own Settings (`settings`, `api`).
- With `library`, the studio opens on its first page shown (`pages[0]`, else `dashboard`), with no home.
- The router sends a page not shown, or one of another library, to where the studio opens.

Roles still turn off what a person can't do: a page shown is one they may open, not one they're given.

**Scrolling.** Another page opens at its top, and the same page stays as it is. Going back, a page opens where it was
once it's tall enough again. That's the window's (`scrollFor`), or embedded, the frame's own scroller's
(`scrollWithin`), with the router leaving the window alone.

**The tabs.** A tab is `{ label, icon, order?, count?, shows? }`.

- With no library open, `studioTabs(count)` gives Libraries and Settings.
- `libraryTabs(modules, host, library)` gives a library's Widgets and Theme, then each module page's `tab` in its
  `order` (50 unless it says), with Settings last.
- Settings shows for the library's publishers where there are roles (`sharedBy`), or when a module puts a
  `library-settings` part there, but never for a library that's part of another.
- `libraryMenu` gives the library's menu: its Samples, then each module page's `menu`.
