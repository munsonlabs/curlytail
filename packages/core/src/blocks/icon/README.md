# core/src/blocks/icon

The optional `Icon` and `IconButton` blocks, `@curlytail/core/icon`. It's an entry of its own, so only an app that uses
icons loads [`@munsonlabs/sigil`](https://www.npmjs.com/package/@munsonlabs/sigil), which draws them by name. An app
adds them to its kit, `createKit({ blocks: [iconBlock, iconButtonBlock] })`.

| File             | What it does                                                                       |
| ---------------- | ---------------------------------------------------------------------------------- |
| `index.ts`       | The entry: the two blocks, `withIcons`, `WIDGET_ICONS`, and what an editor needs   |
| `Icon.vue`       | An icon by `name`, drawn by sigil, at its `size` and `color`                       |
| `IconButton.vue` | An icon to tap in a ring, named by its `label`                                     |
| `sets.ts`        | `ICON_SETS`, the pinned sets, and `iconSource(base, kit)`, where a base's SVGs are |
| `names.ts`       | `iconNames(base, kit)`: every name one of Curlytail's sets draws                   |
| `iconState.ts`   | `useIconState(props)`: what both blocks draw while they're active or not           |
| `iconLibrary.ts` | `iconLibraryFor(kit, base?)`: the sigil library the kit's icons draw from          |
| `sanitizeSvg.ts` | `sanitizeSvg(svg)` and `cleanSvg(svg)`: SVG and nothing else                       |

**`index.ts`** exports `iconBlock`, `iconButtonBlock`, `withIcons` (`../../theme/icons.ts`) and `WIDGET_ICONS`, and,
for an editor, `ICON_SETS`, `iconLibraryFor` and `cleanSvg`.

**`Icon.vue`** is a span that keeps the node's attributes, so it can be picked before its SVG arrives, with sigil's icon
inside. A `label` makes it an image by that name; without one it's hidden from screen readers. `active` draws its
`activeName`, `activeLabel` and `activeFill`.

**`IconButton.vue`** shows its `label` under it with `showLabel`, for a rail of actions. `active` swaps in its
`activeName` and `activeLabel`, and fills an outline icon with `activeFill`. Its own tokens size and colour it:
`icon-button-size`, `icon-button-icon-size`, `icon-button-color` and `icon-button-ring`.

**`sets.ts`.** `ICON_SETS` holds Lucide, Tabler and Phosphor, pinned (`PINNED`), each with where its SVGs are by name.
`iconSource` finds a base's SVGs: the kit's own set by that id, one of these, or an address with `{name}` in it.

**`names.ts`.** `iconNames` (exported from `@curlytail/core/editing`) reads the list a set publishes at the same
version, fetched once. It answers none for a kit's own set or an address, so a reader's page never loads it.

**`iconState.ts`.** `useIconState` answers the name, the label, a fill that loads nothing, and the library: the node's
own set (`library`, `format: 'icon-set'`) or the kit's. `ICON_STATE_PROPS` are the props for them.

**`iconLibrary.ts`.** With a `base`, it's a node's own set's library, whose own SVGs are still its own. A library is
registered once a set. A name is the set's own SVG, else its base's under the name its map gives (over the kit set's
map), transformed as the kit's set says. With no set, or no base, it's `WIDGET_ICONS`, the library a kit registers
itself.

**`sanitizeSvg.ts`.** `sanitizeSvg` keeps SVG and nothing else: no scripts, handlers or links out. It's cleaned by an
instance of DOMPurify of Curlytail's own (`../purify.ts`). `cleanSvg` does the same once DOMPurify's loaded, for an SVG
kept as it's given.

A kit's own icons, registered with sigil by its own code, go in a library of its own, `widget-icons` (`WIDGET_ICONS`),
never `lucide`. A kit's studio entry runs in the studio's page, where `lucide` is the studio's own (pegboard's), and a
kit's `register('lucide', …)` would take its place. Every SVG from a set or a library, its own or fetched, is cleaned,
however trusted where it's published: a library's SVGs are pasted by people, and a set's are someone else's.
