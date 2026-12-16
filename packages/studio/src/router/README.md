# studio/src/router

The studio's pages as routes, and how they're laid out in the header. The router names no module's page: each
module's `pages` are added as they're given.

| File             | What it is                                                                                                                                                                                                                                                  |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `router.ts`      | `createStudioRouter(modules, history)`: the editor at `/edit/<library>/<widget>`, each module's page at its path (one that `fills` the window drawn with no header), and `home` for any other address; a page opened at its top, or where it was going back |
| `libraryTabs.ts` | `libraryTabs(modules, host, library)`: each module page's `tab` (`{ label, icon, order?, count?, shows? }`) among a library's tabs, in its `order` (50 unless it says); `libraryMenu`, each one's `menu`, for the library's menu                            |
