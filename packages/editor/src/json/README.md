# editor/src/json

The open widget as JSON, and what's wrong with it.

| File               | What it is                                                                         |
| ------------------ | ---------------------------------------------------------------------------------- |
| `JsonPanel.vue`    | The JSON panel: the open widget as JSON to type into, with its issues under it     |
| `IssuesButton.vue` | The toolbar's count of issues, coloured by the worst, opening their list           |
| `listedIssues.ts`  | Issues as `IssueList` lists them, each at `#nodeId`, and the node one picked is at |
| `widgetProblem.ts` | Why JSON typed isn't a widget, or takes another widget's id                        |

**`JsonPanel.vue`** shows the widget in pegboard's `JsonEditor` (`@curlytail/pegboard/json`, CodeMirror, loaded with
the first JSON shown), filling its panel. Its issues are underlined at their nodes.

- What's typed is the editor's `edit`. It's applied whenever it's a widget. Otherwise a pegboard `BaseFormField`'s
  error says why, and the last good widget stays drawn.
- The Issues under it are an `EditorSection`, their count in a badge coloured by the worst. It says Applies as you
  type or Not applied, over pegboard's `IssueList`. Picking an issue picks its node and selects its id in the JSON.
- The JSON editor reads Nuxt UI's colour variables, which the panel sets to pegboard's.
- The JSON editor's handle (`reveal`) is the editor's `jsonBox`.

**`IssuesButton.vue`** says how many errors and how many warnings in its tooltip and name. It opens the same list in a
popover, where picking an issue picks its node and nothing more. The JSON panel stays as it was.
