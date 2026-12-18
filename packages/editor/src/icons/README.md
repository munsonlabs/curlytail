# editor/src/icons

The library's icon set (`v-model:icons`, `{ base, custom, map }`), for every widget and published with them. A set given another
base drops its map, whose names were the old base's.

| File             | What it is                                                                                                                                                                                                                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `IconsTab.vue`   | The Icons tab (`G`): where they come from (the app's own, a pinned set, the kit's own set, or an address with `{name}` in it), the icons the widgets draw and the library's own, each in pegboard's `IconTile` drawn as the kit now draws it (sigil, `iconLibraryFor`), marked its own or mapped |
| `IconEdit.vue`   | One icon: drawn as another of its base's names, or as an SVG of the library's own, cleaned (`cleanSvg`) before it's kept, or the set's again                                                                                                                                                     |
| `IconPicker.vue` | An icon's name in pegboard's `IconPicker`, named by its `label`: the library's own, those its widgets draw, or any typed                                                                                                                                                                         |
| `iconSet.ts`     | Where a set can come from, the icons the widgets draw (each prop that's an icon, `format: 'icon'`, and their variants'), and the set with another base, an SVG of its own, or a name mapped                                                                                                      |
