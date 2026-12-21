# editor/src/theme

The Theme tab (`T`): the library's look (`v-model:vars`), for every widget and published with them, or the open
widget's own `vars` over it.

- An `EditorSegmented` chooses which (the studio's `themeScope`), with the plugins' `themeTools` under it.
- Each token is in pegboard's `TokensEditor`, with a field for its kind. A colour's light and dark halves are set
  apart. A token reset is taken out, so the theme's shows through. A drag is one undo step.
- A widget's own goes through `apply`, so it undoes. The library's is the app's to keep.

| File              | What it is                                                                       |
| ----------------- | -------------------------------------------------------------------------------- |
| `ThemeTab.vue`    | The tab: whose theme, what it goes over, and its tokens                          |
| `ThemeTokens.vue` | A look's tokens in `TokensEditor`, over the kit's first theme, each in its group |
| `tokenGroups.ts`  | Every token a widget reads, their groups, and the field each gets                |

**`ThemeTab.vue`** says what each theme goes over, naming the kit's theme, and how light and dark values work.

- A widget's own has Same colours in light and dark (`fixedColors`).
- The font families offered first are the library's own, from whichever plugin provides `fonts` (`families()`).

**`ThemeTokens.vue`** is the tab's, and a studio's Theme page's.

**`tokenGroups.ts`** has Curlytail's tokens and the kit's own, each font with the stack it falls back to. The groups
are, in order:

- the kit's own;
- Colours, a rating's and a kicker's too;
- Card and Box;
- Type, each kind of text's (title-, subtitle-, body-, caption-, kicker-);
- Space and Shape.

A colour gets a colour's field, and only the font tokens get a font's.
