# editor/src/json

`JsonPanel.vue` shows the open widget as JSON, in a pegboard `BaseTextarea` inside a `BaseFormField` that says why
what's typed isn't a widget: each edit that's a widget is applied, one that isn't says why and the last good widget
stays drawn. When the widget changes from elsewhere (a prop, undo, another widget), the text follows, unless it already
says the same widget. `jsonText.ts`: `jsonOf`, a widget as the panel shows it, and `definitionFrom`, text as a widget
or why it isn't one. `IssuesList.vue` lists the open widget's issues, counted in its head, each an `IssueRow.vue`: a
`BaseBadge` saying error or warning, the message, and its node, when it has one, as a link-like `BaseButton` that
picks it.
