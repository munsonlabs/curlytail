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
| `/libraries/<library>`                              | A library's overview (`dashboard`)                             |
| `/libraries/<library>/theme`, `samples`, `settings` | Its `theme`, `samples` and `library-settings`                  |
| `/edit/<library>/<widget>`                          | The editor                                                     |
| A module page's path                                | That page; one that `fills` the window is drawn with no header |
| Any other                                           | Home                                                           |

A module's page named as one of the studio's own throws a sentence.

## Changing it

- A module's page named as one of the studio's own throws a sentence.
- **The pages shown** (`shownPages.ts`): a page is named by its route's name or a module page's `name`. The guard sends
  a page not shown, or one of another library, to where the studio opens. Roles still apply on top.
- **Scrolling.** Going back, a page opens where it was once it's tall enough again. Embedded, that's the frame's own
  scroller (`scrollWithin`), and the router leaves the window and `history.scrollRestoration` alone.
- **The tabs.** A module page's `tab` sits in its `order` (50 unless it says), with Settings last. Settings never shows
  for a library that's part of another.
