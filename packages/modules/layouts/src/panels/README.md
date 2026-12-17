# layouts/src/panels

What the docks hold, each reading and changing the editor's state (`useLayoutEditor`).

| File               | What it is                                                                                                                                                                                                                        |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `InsertTab.vue`    | Insert: pegboard's `InsertPanel` of `insertGroups.ts`, a click giving the picked slot that widget's items, a tile dragged onto the canvas giving them to the slot it's let go on                                                  |
| `insertGroups.ts`  | Any item, then each widget (not a component), By its rules and each of its variants, a tile each carrying what a slot's fill takes (`entry`, and `drag: { fill }`)                                                                |
| `SlotsPanel.vue`   | Slots: in Full, `LayoutMatch`; `LayoutWidths`; each section, once or repeating, moved, a slot added, its `SectionBand`, and its slots in the variant's order, picked or moved; the issues                                         |
| `SlotsActions.vue` | Add a section, in the Slots panel's head                                                                                                                                                                                          |
| `SectionBand.vue`  | A section's band: Add a background, then its background and text colour (`LightDarkField`, the theme's colours), padding and corners (`EditorSegmented` in steps, a value typed in the JSON a step of its own), and taking it out |
| `LayoutMatch.vue`  | Used when…: the layout's `match`, a test at a time (`IfField` over `sourceValues`), and one more to add                                                                                                                           |
| `LayoutWidths.vue` | Full width, folded to start: a checkbox for each widget whose items take a row of their own                                                                                                                                       |
| `JsonPanel.vue`    | The layout as JSON (jsonpad's `JsonEditor`, loaded with the first JSON shown), applied whenever it parses and keeps its id, each problem underlined at its slot, and the issues                                                   |
| `LayoutIssues.vue` | What `validateLayout` finds, pegboard's `IssueList`, each issue picking its slot                                                                                                                                                  |
