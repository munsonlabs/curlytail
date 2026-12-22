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

**`InsertTab.vue`.** A click gives the picked slot that widget's items. A tile dragged onto the canvas gives them to the
slot it's let go on.

**`insertGroups.ts`** lists widgets, not components. Each tile carries what a slot's fill takes (`entry`, and
`drag: { fill }`).

**`SlotsPanel.vue`.** In Full, it starts with `LayoutMatch`. Then come `LayoutWidths`, each section, and the issues.

- Each section is boxed, dashed in the primary colour while it repeats.
- Its head is its name, Once or Repeats and how many times, and its actions (a slot added, moved). The actions show as
  it's pointed at or focused, and always on a touch screen.
- One that repeats can stack each slot as a column, where its slots sit side by side (`setStack`).
- Under it are its `SectionBand`, and its slots in the variant's order. A slot can be picked, or moved from actions
  shown the same way.

**`SectionBand.vue`** starts with Add a background. Then come its Background and Text colour (`LightDarkField`, the
theme's colours), padding and corners (`EditorSegmented`, in steps), and taking it out. A value typed in the JSON is a
step of its own.

**`LayoutMatch.vue`.** Each test is an `IfField` over `contextValues`, the app's context, and there's one more to add.
It says “Any page” while there's none.

**`LayoutWidths.vue`** is folded to start, and kept as it's left in this browser.

**`JsonPanel.vue`.** The `JsonEditor` is loaded with the first JSON shown. The JSON is applied whenever it parses and
keeps its id, and each problem is underlined at its slot.
