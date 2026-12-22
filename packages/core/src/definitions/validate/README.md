# core/src/definitions/validate

The checks `validateDefinition` (`../validate.ts`) runs, each a file. None throws. Each answers problems, sentences at
the node (and variant) they're about. What a node reads is checked against its scope (`../valuesInScope.ts`).

| File               | What it checks                                                                                |
| ------------------ | --------------------------------------------------------------------------------------------- |
| `shape.ts`         | That it's a widget at all; it runs first, alone                                               |
| `tree.ts`          | `treeProblems`, node by node: an id used twice, a block the kit hasn't got, then the rest     |
| `props.ts`         | Each prop, each binding, and each prop a component `required`                                 |
| `component.ts`     | A component's own props declared well, and no `match`, `state` or `fetch`                     |
| `events.ts`        | Each event one the block has, bound to an action in scope                                     |
| `styles.ts`        | A node's `style`, its states, its `styleWhen` rules and its `bindStyle`                       |
| `widgetState.ts`   | A widget's `state`: each a name, never `toggle`, starting as true or false, a number or text  |
| `conditions.ts`    | An `if`'s shape and each test in it, a node's or a variant's rule, and a widget's `match`     |
| `childSlots.ts`    | Each child in a slot its parent has, of a type that slot accepts, with room for it            |
| `openPaths.ts`     | `noticingOpenPaths`: the scope a node's checked in, warning of open paths                     |
| `outOfScope.ts`    | The sentence for a path a node reads that isn't in its scope                                  |
| `typeWords.ts`     | `article` and `typeWords`: a prop's type in words, as the sentences say it                    |
| `variants.ts`      | Each variant's id, group, rule and overrides, then the tree it draws                          |
| `testProblems.ts`  | What's wrong with a test, in words every check of one shares, a layout's rules' too           |
| `fetch.ts`         | `fetchProblems`: each fetch's name, its URL or bound one, its reader and how often it fetches |
| `accessibility.ts` | `accessibilityWarnings`: a picture or a control with no words for it                          |
| `retired.ts`       | `retiredWarnings`: each use of a block its kit has retired                                    |
| `schemeColours.ts` | A warning for each colour set that a dark theme would change                                  |

## Changing it

- `shape.ts` runs first, alone: past it, the rest can trust the shape. `tree.ts` then runs the others for each node.
- A prop the block hasn't got is only a warning, so a widget with a prop a kit has dropped still draws.
- `click` goes only on a block that can be tapped. Any other event must be one the block has.
- A state may change only what it may (`../states.ts`). A state can't be called `toggle`.
- `outOfScope.ts` is the one sentence for a path out of scope, from props, events and conditions alike.
- A warning never blocks: accessibility, retired blocks and scheme colours are only ever warnings, as the widget
  still draws.
- `variants.ts` checks the tree each variant draws, saying only what's new to it, so a problem in the base isn't said
  once per variant.
