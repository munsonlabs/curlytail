# editor/src/props

The picked block's props, in the Props card.

| File                 | What it is                                                                  |
| -------------------- | --------------------------------------------------------------------------- |
| `PropsPanel.vue`     | The editor's `props` panel: the picked node's props, and when it's shown    |
| `PropValueField.vue` | One prop's field, picked by its type                                        |
| `propsEdit.ts`       | `fieldValue` and `setProp`: what a field gives, set on a copy of the widget |

**`PropsPanel.vue`** floats beside the picked block. It opens as a block is picked, and has no button in the bottom
bar. A plugin's panel can replace it, as the inspector's Design does. It shows the picked node's props under a
`BaseCaption` naming its type and id, with a `PropValueField` for each prop of its block's spec. Each change is an
`apply`.

Under them is Shown when: the node's `if` as a rule (`match/IfField.vue`). In Simple, a bound prop shows only its path,
and Shown when is left to Full.

**`PropValueField.vue`** is an `InspectorRow` named for its prop. It holds a `BaseSwitch` for a boolean, a `BaseSelect`
for an enum, a `NumberField` for a number, and a `BaseInput` for the rest. A bound prop shows its path in a `BaseBadge`,
after a link, with a box for the value that draws until the path has one.

- A prop of icons (`format: 'icon'`) is picked in `icons/LibraryIconPicker.vue`. That's an Icon's or IconButton's name, a
  Button's icon, or a kit's own. It picks from the node's own set when the node names one.
- The set itself (`format: 'icon-set'`, an Icon's `library`) is picked in `icons/IconSetSelect.vue`.
- An Image's address has `images/LibraryImagePicker.vue` beside its box.

**`propsEdit.ts`.** `fieldValue` turns what a field gives into its prop's type. `setProp` sets one prop on a copy, and
takes it out when it's emptied, so the JSON says only what's chosen.
