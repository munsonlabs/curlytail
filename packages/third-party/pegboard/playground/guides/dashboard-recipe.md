# Recipe: a dashboard

We'll build a newsroom's dashboard in three steps. Each step is a whole file that runs on its own, and each grows from
the one before it. Put it inside your `BaseApp` ([Start here](#/start-here) shows how), in an element as tall as the
page.

## 1. The frame

`DashboardGroup` is the frame: it takes the whole height it's given, and lays out what's in it side by side.

- `DashboardSidebar` is where the app goes. Give it `items`, each a page with its `label` and `icon`, and mark the
  page you're on `active`. Drag its edge to resize it; its button folds it to a rail of icons.
- `DashboardPanel` is a column beside it, whose body scrolls.
- `DashboardPageHeader` starts the page: its title large, a line under it, and its buttons at the end.

<!-- example: Frame.vue tall -->

The frame measures its own width, not the window's: narrower than a phone, the sidebar becomes a bar of tabs along
the bottom (`mobile="tabs"`). Its width, and whether it's folded, are remembered in this browser, under its
`storage-key`.

## 2. A row of numbers

`StatTile` is a number that matters: its label, its value, and how it changed. `change` says by how much and which way
(`up`, `down` or `flat`), and the tile colours it and says it as a sentence for a screen reader. Its `#chart` slot
takes a `Sparkline`, a small trend with no axes.

`StatGrid` lays the tiles out in a row, as many as fit at `min` wide, wrapping when there's no room.

<!-- example: WithStats.vue tall -->

## 3. A chart and a table

`Card` is a part of the page with a title. In it go a `BarChart`, its `items` each a `label` and a `value`, and a
`DataTable`, its `columns` each the `key` of a value in your rows and the heading over it.

A column marked `sortable` sorts the table when its heading is clicked: the sort is the table's `v-model:sort`. A
`#cell-<key>` slot draws a cell your way, here the number of readers with its thousands marked.

<!-- example: WithChartAndTable.vue tall -->

Point at a bar, or focus the chart and use the arrow keys, to read its value. A screen reader hears the chart as a
table.

## Where to go next

- `LineChart` for a change over time, and `ChartLegend` for several series.
- `DataTable` can tick rows (`selectable`), open them to show more (`expandable`), and page through them with
  `Pagination`.
- `DashboardNavbar` puts a bar along the top, and `DashboardSwitcher` picks between workspaces. The Dashboard demo in
  the sidebar has them all.
