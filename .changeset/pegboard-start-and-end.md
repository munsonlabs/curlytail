---
'@munsonlabs/pegboard': minor
---

A side an app names is `start` or `end`, as the line of text runs, in place of `left` and `right`: the left and the
right left to right, the other way round right to left, as they were drawn already. Breaking, with no aliases:

| Where                                                                                                            | Old                                                                                        | New                                                                                           |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `DockPanel`'s `side`, `DockSide`'s and `DockPlaceButton`'s `side`, `DockPlace`'s and `DockLocation`'s `side`     | `'left'`, `'right'`                                                                        | `'start'`, `'end'`                                                                            |
| `DockSideName`                                                                                                   | `'left' \| 'right'`                                                                        | `'start' \| 'end'`                                                                            |
| `DocksLayout` (`docks.docks.value`)                                                                              | `{ left, right, floating }`                                                                | `{ start, end, floating }`                                                                    |
| `DockWidths` (`useDocks`' and `dropZones`' `widths`)                                                             | `{ left: 17, right: 22 }`                                                                  | `{ start: 17, end: 22 }`                                                                      |
| `useDocks`' `inset`, `sideWidths`                                                                                | `{ left, right }`                                                                          | `{ start, end }`                                                                              |
| `SIDES`                                                                                                          | `['left', 'right']`                                                                        | `['start', 'end']`                                                                            |
| `DockSide`'s `data-dock-side`, its groups' `data-dock-group`                                                     | `left`, `right:0`                                                                          | `start`, `end:0`                                                                              |
| `DashboardSide` (`DashboardSidebar`'s and `DashboardSidebarCollapse`'s `side`, `DashboardNavbar`'s `toggleSide`) | `'left' \| 'right'`, `'left'` by default                                                   | `'start' \| 'end'`, `'start'` by default                                                      |
| `DashboardSidebar`'s `data-side`                                                                                 | `left`, `right`                                                                            | `start`, `end`                                                                                |
| `BaseSlideover`'s and `BaseDrawer`'s `side`                                                                      | `BaseSide`: `'top' \| 'right' \| 'bottom' \| 'left'`; the slideover's `'right'` by default | `BaseScreenEdge`: `'top' \| 'end' \| 'bottom' \| 'start'`; the slideover's `'end'` by default |
| `BaseSlideover`'s `data-side`                                                                                    | `left`, `right`                                                                            | `start`, `end`                                                                                |
| `BaseToaster`'s `position` (`BaseApp`'s `toaster`)                                                               | `'top-left'`, `'top-right'`, `'bottom-left'`, `'bottom-right'` (the default)               | `'top-start'`, `'top-end'`, `'bottom-start'`, `'bottom-end'` (the default)                    |
| `BaseToaster`'s `data-position`                                                                                  | `…-left`, `…-right`                                                                        | `…-start`, `…-end`                                                                            |

New types: `BaseLineSide` (`'start' | 'end'`) and `BaseScreenEdge`. A dock layout and side widths remembered with
`left` and `right` are read as `start` and `end`, so a saved layout isn't lost. Unchanged: a floating part's `side`
(`BaseFloating`'s `BaseSide`, `BarPopover`'s, a tour step's) is Reka UI's, `left` or `right` as drawn either way;
`WidthHandle`'s `side` is a device frame's edge on the canvas; `BaseDrawer`'s `data-side` is the edge vaul-vue draws
it at; the `left` and `right` labels name the side as it's seen; and `DashboardNavbar`'s and `DashboardToolbar`'s
`left` and `right` slots keep their names.
