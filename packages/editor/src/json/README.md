# editor/src/json

`JsonPanel.vue` shows the open widget as JSON in jsonpad's `JsonEditor` (`@munsonlabs/jsonpad`, CodeMirror, loaded with
the first JSON shown), its issues underlined at their nodes, filling its panel, in a pegboard `BaseFormField` that says
why what's typed isn't a widget: each edit that's a widget is applied, one that isn't says why and the last good widget
stays drawn. jsonpad reads Nuxt UI's colour variables, which the panel sets to pegboard's. When the widget changes from
elsewhere (a prop, undo, another widget), the text follows, unless it already says the same widget. `jsonText.ts`:
`jsonOf`, a widget as the panel shows it, and `definitionFrom`, text as a widget or why it isn't one.
`IssuesList.vue` lists the open widget's issues, which `IssuesCount.vue` counts in its panel's head, each an
`IssueRow.vue`: a `BaseBadge` saying error or warning, the message, and its node, when it has one, as a link-like
`BaseButton` that picks it.
