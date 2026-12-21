# inspector/src/design

The Design tab of the right panel (`D`), in place of the studio's Props (`replaces`), editing all Props did and more.

- It floats by what's selected and opens as an element is (`plugin.ts`'s `setup`).
- It has no dock head (`head: false`). Its own, `DesignHead.vue`, shows what's selected, or the widget; it docks the
  tab, floats it again, and drags it as a dock head would.
- Every change goes through the studio's `apply`, as a new definition the model made, so undo and the JSON follow.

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

**`DesignPanel.vue`.** With an element selected, it's `SelectionPanel`. With none, it has a head of the widget's name,
`widget` or `component`, and ⋯ (`designMenu.ts`). Below are its settings, and the way to its Theme (`T`).

**`SelectionPanel.vue`.**

- Its head has the block's icon and label (the kit's description its tooltip), and its id. A Slot's name sits beside
  the id, `· default` with none.
- - adds what goes inside it, by its slots, or after it. It's disabled, saying why, when nothing fits.
- ⋯ is `useSelectedNode`'s menu: Ask the AI, duplicate, wrap, move, select its container, copy as JSON, show in the
  JSON, delete or hide in a variant, in and out, and its slot. Then come Theme, JSON and Close the panel.
- Pegboard's `SelectionPath` shows the way to it from the root; a crumb picked selects it.
- In a pinned variant it says “Editing X: changes go to the variant.”
- When it isn't on the canvas, it says why with an eye-off. It may be hidden in the variant, itself or inside what is,
  with Show. Or it may not be drawn for this data.
- Then its sections.

**`NodeSections.vue`** shows Content, Layout for a block that lays things out, Action, Show when (`IfField`), Style and
Style when. Each edit is made by `nodeEdits`. What it binds is the studio's `valuesAt`, a tried fetch's answer too. In
Simple (the studio's `simple`), it shows Content, Layout and Simple's Style.

**`ContentSection.vue`.**

- It shows a Slot's name (`SlotNameRow`). When the container has named slots, it shows the slot the element is in
  (`SlotPickRow`).
- Then its props, each a pegboard `InspectorRow`. What a prop draws from data and its choices are always there; the
  rest come from +.
- A prop is fixed or bound to a value in scope (a combobox), and can be unbound back.
  - Fixed, it's a switch, segments, a select, a number, an icon (a prop of `format: 'icon'`) or an image picked, or
    words. A style value is offered the theme's tokens. A Widget block picks its widget and variant from the library's.
  - Bound, it still has its words for while the data has none.
- Each resets to its default, or in a variant to the base.
- In Simple it shows what the block says Simple offers (`inspector.simple.props`) and what's bound. Else it shows only
  words, pictures, choices and what's bound. A bound prop shows only its path.

**`LayoutSection.vue`** sets where things sit with pegboard's `AlignGrid`, whichever way it runs. The gap steps along
the theme's space steps (`StepSlider`).

**`ActionSection.vue`** shows the base's action in a variant.

**`StyleSection.vue`.**

- It edits the styles, or a state's: Default, Hover, Pressed or Focus, in pegboard's `EditorSegmented`, with a dot on
  each the node has.
- Padding and margin are in pegboard's `BoxSides`. Then there's a row for each property.
- A row's value is a `SuggestInput`, offering the theme's tokens that fit before anything's typed. A colour's has a
  `ColourSwatch`, and a moon that splits it into a light and a dark value, each set apart, or back to one.
- Dragging a row's label steps its value along its scale. A value can be bound to a value in scope (`bindStyle`, a
  combobox), with its own value then for when the data has none.
- In a variant, a row it changed can be reset to the base's.
- Then come the block's own tokens (core's `blockTokens`: a Card's background, padding, corners), a row each, set or
  not. Each shows what the theme makes it until it's set.
- - adds a property by group, or any typed. A state is offered only what it may change. Why one can't be added there is
    said as it's typed. Padding on a block that pads with a token of its own points to that token.
- In a variant, its own styles go over the base's, and the section is dotted.

**`SimpleStyleSection.vue`** shows only what the block says Simple offers (`inspector.simple.style`), when it says, and
nothing when that's nothing. It has text colour and fill (pegboard's `ColourField`), and text size, weight, corners and
shadow as named steps (`EditorSegmented`), and the box. Each resets to the theme. It writes the styles Full shows.

**`simpleStyle.ts`.** `simpleOffer` is what Simple offers a block, and it also says which step a value is.

- It's the block's own `inspector.simple`. For Curlytail's own blocks, it's the lists kept here, so readers never
  download them. Else it's every control that suits the block, and the box.
- Colours come first, then each scale's steps from Curlytail's tokens and the kit's along it (`text-`, `weight-`,
  `radius-`, `shadow-`). The text ones are only for a block that isn't a container.

**`StyleWhenSection.vue` and `StyleWhenRule.vue`.** Each rule's condition is an `IfField` over what it reads. Its styles
are offered tokens as Style's are. In a variant, its own rules take the place of the base's.

**`styleTokens.ts`** says:

- which tokens a property is offered: a colour the theme's colours, a size its sizes, none where none would fit;
- the scale a value steps along, and a token's swatch in the library's look;
- what a style added starts as, the box's sides, and a node's style rows;
- what a token is in the library's look before it's set;
- what typing a property adds, and which props of a block take a style value.

**`styleState.ts`** keeps the shared list of styles Style edits. Its CSS draws a state on the canvas without it
happening.

**`SlotNameRow.vue`.** A name with a space, `default`, or another Slot's is refused, said under it, with what was typed
left there. In a variant, it shows the base's.

**`SlotPickRow.vue`** offers a component's default and named Slots, or a Card's body, header, media and footer. In a
variant, it shows the base's.

**`nodeEdits.ts`** sets, resets and binds a prop or a style, and says whether a field is the variant's to change. A
node's slot is set and a Slot named on the base only. A name refused comes back as why.

**`fieldLabels.ts`.** The slot with no name is a built-in's Body, and a component's Default slot. It also labels the
values in scope a prop binds to, or an action is.
