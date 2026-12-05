import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "One row of a `LayerTree`: its chevron, icon and name, where a drag would land on it, and its name as a field while it's renamed (double-click, F2 or Enter; Enter or leaving keeps it, Escape doesn't).",
  props: {
    row: 'The row, as `treeRows` gives it.',
    selected: "Whether it's the row selected.",
    focusable: "Whether it's the row Tab reaches: the tree is one stop, its rows stepped through with the arrows.",
    landing: 'Where a drag would land on it: `before`, `after` or `inside`, or nothing.',
    dimmed: "Faded, while it's the row dragged.",
    renamable: 'Whether its name can be changed.',
    ui: 'Classes for its parts, as `LayerTree`’s `ui` gives them.',
  },
}
