# editor/src/icons

The library's icon set (`v-model:icons`, `{ base, custom, map }`), for every widget and published with them. A set
given another base drops its map, whose names were the old base's.

| File                    | What it is                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------- |
| `IconsTab.vue`          | The Icons tab (`G`): the library's own icons, where the set comes from, and what the widgets draw |
| `IconEdit.vue`          | One icon: the names it likely means, or drawn as another name or an SVG of the library's          |
| `LibraryIconPicker.vue` | An icon's name, in pegboard's `IconPicker`, from the library's own and the widgets'               |
| `IconSetSelect.vue`     | The set a node draws its icons from (a prop of `format: 'icon-set'`)                              |
| `iconSet.ts`            | Where a set comes from, the icons the widgets draw, and the set changed                           |
| `useIconNames.ts`       | The names the set draws (core's `iconNames`), loaded as its base changes                          |

## Changing it

- **Match N**, drawing each icon it's sure of as the set names it, is one step undone from its toast.
- `IconEdit` offers the names an icon likely means: the sdk's `sureIcon` first, then `nearestIcons`. An SVG of the
  library's own is cleaned (`cleanSvg`) before it's kept.
- `LibraryIconPicker` and `IconSetSelect` draw from a node's own set when it names one, and `iconSet.ts` leaves those nodes out
  of the library's set (the sdk's `ownIconSet`).
- `useIconNames` gives none while they load, for a set with no list, or for one that didn't load.
