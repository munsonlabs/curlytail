# core/src/blocks/icon

The optional `Icon` and `IconButton` blocks, `@curlytail/core/icon`: an entry of its own, so only an app that uses
icons loads [`@munsonlabs/sigil`](https://www.npmjs.com/package/@munsonlabs/sigil), which draws them by name. An app
adds them to its kit, `createKit({ blocks: [iconBlock, iconButtonBlock] })`.

| File             | What it does                                                                                                                                                                                                                                                                                              |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.ts`       | The entry: `iconBlock`, `iconButtonBlock`, `withIcons` (`../../theme/icons.ts`), `WIDGET_ICONS`, and for an editor `ICON_SETS`, `iconLibraryFor` and `cleanSvg`                                                                                                                                           |
| `Icon.vue`       | A span that keeps the node's attributes, so it can be picked before its SVG arrives, sigil's icon inside, its `name`, `size` and `color`; a `label` makes it an image by that name, else it's hidden from screen readers                                                                                  |
| `IconButton.vue` | An icon to tap, named by its `label`; `active` swaps its icon for `activeName`. Its own tokens size and colour it: `icon-button-size`, `icon-button-icon-size`, `icon-button-color`, `icon-button-ring`                                                                                                   |
| `sets.ts`        | `ICON_SETS`, Lucide, Tabler and Phosphor, pinned (`PINNED`), each with where its SVGs are by name, and `iconSource(base, kit)`, a base's SVGs: the kit's own set by that id, one of these, or an address with `{name}` in it                                                                              |
| `names.ts`       | `iconNames(base, kit)` (`@curlytail/core/editing`), every name one of Curlytail's sets draws, from the list it publishes at the same version, fetched once; none for a kit's own set or an address, so a reader's page never loads it                                                                     |
| `iconLibrary.ts` | `iconLibraryFor(kit)`: the sigil library the kit's icons draw from, registered once a set: a name is the set's own SVG, else its base's under the name its map (over the kit set's) gives, transformed as the kit's set says; with no set, or no base, `WIDGET_ICONS`, the library a kit registers itself |
| `sanitizeSvg.ts` | `sanitizeSvg(svg)`: SVG and nothing else, no scripts, handlers or links out, cleaned by an instance of DOMPurify of Curlytail's own (`../purify.ts`); `cleanSvg(svg)`, the same once DOMPurify's loaded, for an SVG kept as it's given                                                                    |

A kit's own icons, registered with sigil by its own code, go in a library of its own, `widget-icons` (`WIDGET_ICONS`),
never `lucide`: a kit's studio entry runs in the studio's page, where `lucide` is the studio's own (pegboard's), and a
kit's `register('lucide', …)` would take its place. Every SVG from a set or a library, its own or fetched, is cleaned,
however trusted where it's published: a library's SVGs are pasted by people, and a set's are someone else's.
