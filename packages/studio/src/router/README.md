# studio/src/router

The studio's pages as routes, and how they're laid out in the header. The router names no module's page: each
module's `pages` are added as they're given.

| File             | What it is                                                                                                                                                                                                                                                                                                                                     |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `router.ts`      | `createStudioRouter(modules, history)`: home at `/`, a library's overview (`dashboard`) at `/libraries/<library>`, its `theme` and `samples` under it, the editor at `/edit/<library>/<widget>`, each module's page at its path (one that `fills` the window drawn with no header), and home for any other address                             |
| `scrollFor.ts`   | Where a page opens: at its top when it's another, as it is when it's the same, and going back, where it was once it's tall enough again                                                                                                                                                                                                        |
| `libraryTabs.ts` | `studioTabs(count)`, the tabs with no library open (Libraries); `libraryTabs(modules, host, library)`: its Widgets and Theme, then each module page's `tab` (`{ label, icon, order?, count?, shows? }`) among a library's tabs, in its `order` (50 unless it says); `libraryMenu`, its Samples, then each one's `menu`, for the library's menu |
