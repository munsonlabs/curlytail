# core/src/blocks/icon

The optional `Icon` and `IconButton` blocks, `@curlytail/core/icon`, drawn by name by
[`@munsonlabs/sigil`](https://www.npmjs.com/package/@munsonlabs/sigil), which only an app using icons loads. For a
user: [Entries](https://curlytail-docs.pages.dev/core/features/entries#optional-blocks).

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

## Changing it

- **A kit's own icons go in `widget-icons`** (`WIDGET_ICONS`), never `lucide`. A kit's studio entry runs in the studio's
  page, where `lucide` is the studio's own, and a kit registering it would take its place.
- **Every SVG is cleaned** (`sanitizeSvg.ts`, DOMPurify of Curlytail's own), however trusted where it's published: a
  library's SVGs are pasted by people, and a set's are someone else's.
- `ICON_SETS` are pinned (`PINNED`). `iconNames` reads the list a set publishes at that version, fetched once, and
  answers none for a kit's own set or an address, so a reader's page never loads it.
- `Icon.vue` is a span keeping the node's attributes, so it can be picked before its SVG arrives. Without a `label` it's
  hidden from screen readers.
- A library is registered once a set (`iconLibrary.ts`). A name is the set's own SVG, else its base's under the name
  its map gives, transformed as the kit's set says.
