# editor/src/icons

The library's icon set (`v-model:icons`, `{ base, custom, map }`), for every widget and published with them. A set
given another base drops its map, whose names were the old base's.

| File                | What it is                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| `IconsTab.vue`      | The Icons tab (`G`): the library's own icons, where the set comes from, and what the widgets draw |
| `IconEdit.vue`      | One icon: the names it likely means, or drawn as another name or an SVG of the library's          |
| `IconPicker.vue`    | An icon's name, in pegboard's `IconPicker`                                                        |
| `IconSetSelect.vue` | The set a node draws its icons from (a prop of `format: 'icon-set'`)                              |
| `iconSet.ts`        | Where a set comes from, the icons the widgets draw, and the set changed                           |
| `useIconNames.ts`   | The names the set draws (core's `iconNames`), loaded as its base changes                          |

**`IconsTab.vue`**, from the top:

- The library's own icons, as rows: each one's glyph and name, “replaces X's” when the set has one so named, and edit
  and remove.
- A listed set to browse. It's searched (“Search N icons”), showing the first 120 until then, and a click copies a
  name.
- Where the set comes from, in an `EditorSegmented`: the app's own, a pinned set, the kit's own set, or an address with
  `{name}` in it. A hint under it says what that means.
- The icons the widgets draw, each in pegboard's `IconTile`, drawn as the kit now draws it (sigil, `iconLibraryFor`).
  Each is marked as its own, mapped, or not in the set, once the set's names are in.
- Match N draws each it's sure of as the set names it. It's undone from its toast in one step.

**`IconEdit.vue`.** For an icon the set hasn't got, it offers the names it likely means: the sdk's `sureIcon` first,
then `nearestIcons`. A click draws it as that. An icon can also be drawn as another of its base's names, or as an SVG
of the library's own, cleaned (`cleanSvg`) before it's kept, or as the set's again.

**`IconPicker.vue`** is named by its `label`. It offers the library's own icons, those its widgets draw, or any name
typed. It draws them from a node's own set (`base`) when the node names one.

**`IconSetSelect.vue`** offers one of Curlytail's sets or the kit's. With none picked, the node draws from the
library's.

**`iconSet.ts`.**

- Where a set can come from.
- The icons the widgets draw from the library's set: each prop that's an icon (`format: 'icon'`), and their variants'.
  A node drawing from a set of its own is left out (the sdk's `ownIconSet`).
- Those the set hasn't got, and the ones it surely means by them.
- The set with another base, an SVG of its own, a name mapped, or each match mapped.

**`useIconNames.ts`** gives none while they load, for a set with no list, or for one that didn't load.
