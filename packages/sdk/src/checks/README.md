# sdk/src/checks

The `./checks` entry: a kit described and a widget's problems said. It's for whatever checks a widget outside the
studio's editor, like a model writing widgets or the `curlytail` command. It imports core's `./editing` and its types,
nothing else.

| File          | What it is                                                                   |
| ------------- | ---------------------------------------------------------------------------- |
| `describe.ts` | `describeKit(kit, { components })`, the kit as plain JSON, its keys sorted   |
| `icons.ts`    | The names an icon set draws, and an icon it hasn't got said with the nearest |
| `issues.ts`   | `formatIssue(problem, { severity, prefix })`, a problem as a line            |

**`describe.ts`.** It lists the kit's blocks, sources, themes and tokens (Curlytail's, then the kit's own, `kit: true`),
its icons, and the library's components last.

**`icons.ts`.**

- `iconNamesFor(kit)` is the names its set draws (core's `iconNames`), or none to check against.
- `nearestIcons(name, names)` finds the same words in another order, else the fewest edits away.
- `sureIcon(name, names)` is the one it surely means, never one only near: the word plural or singular,
  `<name>-simple`, `player-<name>`, or its words in another order.
- `ownIconSet(node, kit)` is the set a node draws from when it names another than its library's (a prop with
  `format: 'icon-set'`).
- `iconAdvice(widgets, { kit, iconNames })` lists each fixed icon name (a prop with `format: 'icon'`) that the set, the
  library's own icons and its map haven't got. A node drawn from a set of its own is left out.

**`issues.ts`.** A line says where the problem is (`prefix`, `error`, `(variant …)`, `#node`), then what's wrong.
