# editor/src/props

`PropsPanel.vue`, the studio's `props` panel, floats beside the picked block, opened as one's picked and with no button
in the bottom bar (a plugin's panel can replace it, as the inspector's Design does). It shows the picked node's props under a `BaseCaption` naming its type and id, a `PropValueField.vue` for
each prop of its block's spec: an `InspectorRow` named for it, holding a `BaseSwitch` for a boolean, a `BaseSelect` for an enum, a `NumberField`
for a number and a `BaseInput` for the rest. A bound prop shows its path in a `BaseBadge`, after a link, with a box
for the value that draws until the path has one. Each change is an `apply`. `propsEdit.ts`: `fieldValue` turns what a
field gives into its prop's type, and `setProp` sets one prop on a copy, taking it out when it's emptied, so the JSON
says only what's chosen. A prop of icons (`format: 'icon'`: an Icon's or IconButton's name, a Button's icon, a kit's own) is picked in `icons/IconPicker.vue`, from the node's own set when it names one, the set itself (`format: 'icon-set'`, an Icon's `library`) in `icons/IconSetSelect.vue`, and an Image's address has `images/ImagePicker.vue` beside its box. Under them, Shown when: the node's `if` as a rule (`match/IfField.vue`). In Simple, a bound prop is only its path, and Shown when is Full's.
