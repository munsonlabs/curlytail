# inspector/src/design

The Design tab of the right panel (`D`), in place of the editor's Props (`replaces`), editing all Props did and more.

- It floats by what's selected and opens as an element is (`plugin.ts`'s `setup`).
- It has no dock head (`head: false`). Its own, `DesignHead.vue`, shows what's selected, or the widget; it docks the
  tab, floats it again, closes it with its ×, and drags it as a dock head would.
- Every change goes through the editor's `apply`, as a new definition the model made, so undo and the JSON follow.

| File                                        | What it is                                                                               |
| ------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `DesignPanel.vue`                           | The element selected, or with none the widget's head, settings and Theme                 |
| `SelectionPanel.vue`                        | The selected element: its head, the path to it, why it's not on the canvas, its sections |
| `NodeSections.vue`                          | One element's sections, each pegboard's `EditorSection`                                  |
| `ContentSection.vue`                        | An element's Slot name, its slot, and its props, each fixed or bound                     |
| `LayoutSection.vue`                         | Which way it runs, where things sit, its gap and whether it wraps                        |
| `ActionSection.vue`                         | What a tap and each event does: one of the kit's actions in scope, and what it passes    |
| `WidgetSettings.vue`                        | The widget's `state`, how it starts for every reader, a switch or a field each           |
| `StyleSection.vue`                          | Its styles, or a state's, and the block's own tokens                                     |
| `SimpleStyleSection.vue`                    | Style in Simple: only what the block says Simple offers                                  |
| `simpleStyle.ts`                            | What Simple offers a block, each scale's steps, and which step a value is                |
| `StyleWhenSection.vue`, `StyleWhenRule.vue` | Its `styleWhen`: each rule's condition, and its styles                                   |
| `styleTokens.ts`                            | Which tokens a property is offered, the scales, and what a style row starts as           |
| `styleState.ts`                             | Which styles Style edits, and the CSS that draws a state on the canvas                   |
| `styleWhen.ts`                              | A `styleWhen` rule's condition and styles set, and the list's rules replaced and removed |
| `SlotNameRow.vue`                           | A Slot's Name, blank for the default slot                                                |
| `SlotPickRow.vue`                           | The slot of its container a child is in, from those that take it                         |
| `nodeEdits.ts`                              | The edits a section makes to one node in the pinned variant                              |
| `fieldLabels.ts`                            | A prop's or a slot's name as a label, and the values in scope a prop binds to            |
| `layoutProps.ts`                            | Which props are layout, and the alignment grid to and from `align` and `justify`         |
| `settings.ts`                               | A widget's settings and one set                                                          |
| `designMenu.ts`                             | What Design's ⋯ ends with: the right side's other panels, and closing it                 |

What each section shows is in the docs: [Design](https://curlytail-docs.pages.dev/studio-package/the-studio/editing-on-the-canvas#design).

- **Edits go through `nodeEdits`,** which says whether a field is the pinned variant's to change. A node's slot is set
  and a Slot named on the base only, so in a variant `SlotNameRow`, `SlotPickRow` and `ActionSection` show the base's.
- **Simple writes what Full shows.** `SimpleStyleSection` sets the same styles, as named steps along a scale.
- `simpleOffer` is the block's own `inspector.simple`. For Curlytail's own blocks it's the lists kept in
  `simpleStyle.ts`, so readers never download them. Else it's every control that suits the block.
- A Slot's name with a space, `default`, or another Slot's is refused under it, what was typed left there.
- `styleState.ts` keeps the one list of styles Style edits, and its CSS draws a state on the canvas without it
  happening.
- In a variant, its own styles go over the base's, and its own `styleWhen` rules take the place of the base's.
- What a prop binds to is the editor's `valuesAt`, a tried fetch's answer too.
