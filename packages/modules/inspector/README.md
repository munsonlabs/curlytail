# @curlytail/inspector

Visual editing for Curlytail widgets: the widget as data, edited by pure functions that know a pinned variant.

## Entries

| Entry | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`   | The model, no Vue: nodes added (`addBeside`, `addNode`, `newNode`, `placeFor`), duplicated, wrapped in a Stack, deleted, moved (`moveNode`, `moveTo`, `moveBy`, in and out) and put in a slot; fields set fixed or bound (`setField`, `bindProp`, `resetField`, `setStyleWhen`, `setHidden`), with what a variant draws (`effectiveNode`); where a block fits (`fitsIn`, `fitsAt`, `slotsFor`); a drag's landing and drop (`itemPosition`, `dropItem`); a new block bound to the data that fits it (`suggestBindings`, `withSuggestedBindings`), with an app's own field names (`checkFieldHints`); and each block's icon and what a node shows (`iconFor`, `hintFor`) |

```ts
import { addBeside, setField } from '@curlytail/inspector'

const { definition, id } = addBeside(kit, widget, 'title', 'Text', 'after')
const pinned = setField(definition, 'compact', id, 'props', 'variant', 'caption')
```

Every edit is given a definition and returns a new one, never changing what it was given: an editor hands it to the
studio's `apply`, and undo follows. One that can't be made returns the definition it was given, the same object.

**In a variant** (its id given), an edit lands in its `overrides`, as core draws a variant: a prop or a binding
changed, a node hidden or reordered among its siblings. Structure is the base's, the same in every variant, so a move
to another parent, a new block, and a change to a node's styles, action or rule are refused there.
