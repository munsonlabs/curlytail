# editor/src/library

The widgets in and out of the editor, each a modal opened from the widget's ⋯ or ⌘K.

| File                 | What it is                                                                       |
| -------------------- | -------------------------------------------------------------------------------- |
| `newDefinition.ts`   | `newDefinition` and `withNewNodeIds`: a new widget or component, blank or a copy |
| `NewWidgetModal.vue` | New widget or component, in pegboard's `NameIdModal`                             |
| `imported.ts`        | `readImport` and `withImported`: JSON read as widgets, and added to the list     |
| `ImportModal.vue`    | Import: JSON typed, pasted or a file, checked before it's added                  |
| `ExportModal.vue`    | Export: the open widget or every one, as JSON, copied or downloaded              |

**`newDefinition.ts`.** `newDefinition` makes a widget or a component, blank or a copy, at the version written. Its id
comes from its name, one no widget in the library has. A widget's match is its rules, and a copy's own is left behind,
as is the template a copy was copied from: it's the library's own.
`withNewNodeIds` gives a copy's every node a new id no other widget has, and its variants' overrides and orders follow.

**`NewWidgetModal.vue`** asks what it is, and what it starts from: blank, or a copy of one of its kind. For a widget it
asks when it draws (`MatchFields`). It emits `create` with what it makes.

**`imported.ts`.** `readImport` reads JSON as a widget or a list of them. Each goes through `admit`, which brings it up
to the version written and checks it against the kit and the library's components. `withImported` puts each in place
of the widget with its id, and adds the rest after.

**`ImportModal.vue`** takes JSON typed or pasted (pegboard's `JsonEditor`) or a file (`FileDrop`). Before it's added, it
says whether each adds or replaces a widget, what was changed to bring it in, and its problems. It emits `import` with
them.

**`ExportModal.vue`** gives the shape Import takes back.
