# editor/src/json

`JsonPanel.vue` shows the open widget as JSON in jsonpad's `JsonEditor` (`@munsonlabs/jsonpad`, CodeMirror, loaded with
the first JSON shown), its issues underlined at their nodes, filling its panel. What's typed is the studio's `edit`:
applied whenever it's a widget, and otherwise said in a pegboard `BaseFormField`'s error, the last good widget staying
drawn; the Issues under it (an `EditorSection`, their count in a badge coloured by the worst) say which, Applies as you type or Not applied, over pegboard's
`IssueList`, where picking one picks its node and selects its id in the JSON. jsonpad reads Nuxt UI's colour
variables, which the panel sets to pegboard's. The editor's handle (`reveal`) is the studio's `jsonBox`.
`IssuesButton.vue` is the toolbar's count of them, coloured by the worst, saying how many errors and how many warnings
in its tooltip and name, and opening the same list in a popover, where picking one picks its node
and nothing more (the JSON panel stays as it was). `listedIssues.ts`: issues as `IssueList` lists them, each at `#nodeId`, and the node one picked is at.
`widgetProblem.ts`: why JSON typed isn't a widget, or takes another widget's id.
