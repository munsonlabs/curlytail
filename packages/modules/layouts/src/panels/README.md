# layouts/src/panels

What the docks hold, each reading and changing the editor's state (`useLayoutEditor`).

| File               | What it is                                                                           |
| ------------------ | ------------------------------------------------------------------------------------ |
| `InsertTab.vue`    | Insert: pegboard's `InsertPanel` of `insertGroups.ts`                                |
| `insertGroups.ts`  | Insert's tiles: Any item, then each widget, By its rules and each of its variants    |
| `SlotsPanel.vue`   | Slots: which pages it's for, full widths, each section and its slots, and the issues |
| `SlotsActions.vue` | Add a section, a text button in the Slots panel's head                               |
| `SectionBand.vue`  | A section's band: its background, text colour, padding and corners                   |
| `LayoutMatch.vue`  | Used when…: the layout's `match`, a test at a time                                   |
| `LayoutWidths.vue` | Full width: a checkbox for each widget whose items take a row of their own           |
| `JsonPanel.vue`    | The layout as JSON (pegboard's `JsonEditor`), and the issues                         |
| `LayoutIssues.vue` | What `validateLayout` finds, pegboard's `IssueList`, each issue picking its slot     |

- Insert lists widgets, not components. Each tile carries what a slot's fill takes (`entry`, and `drag: { fill }`).
- The JSON is applied whenever it parses and keeps its id. A value typed there that isn't one of a band's steps is a
  step of its own in `SectionBand`.
- `LayoutWidths` is folded to start, and kept as it's left in this browser.
