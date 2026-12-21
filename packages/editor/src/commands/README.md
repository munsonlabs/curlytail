# editor/src/commands

The keyboard's way into everything.

| File                 | What it is                                                    |
| -------------------- | ------------------------------------------------------------- |
| `paletteGroups.ts`   | ⌘K's groups, for pegboard's `CommandPalette`                  |
| `editorShortcuts.ts` | The editor's keys for `useShortcuts`, and the sheet `?` opens |

**`paletteGroups.ts`** gives, in groups:

- every widget;
- the plugins' `commands(editor)`;
- the editor's own: New widget or component…, Theme, undo, each panel, the panels put back, the shortcuts, and the tour;
- in Full, a When it draws group for the open widget: When it draws…, its variants (Variants and rules…), and each
  variant to draw and edit (Variant: Automatic, Follow, Base, and each of its own);
- the canvas's.

**`editorShortcuts.ts`** gives the zoom's keys, each panel's, V and H, ⌘Z and ⇧⌘Z, ⌘K and ?. The sheet `?` opens lists
the plugins' groups first, then these, grouped by what they're for.
