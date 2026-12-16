# editor/src/theme

The Theme tab (`T`): the library's look (`v-model:vars`), for every widget and published with them, or the open
widget's own `vars` over it, chosen by an `EditorSegmented` (the studio's `themeScope`), with the plugins' `themeTools`
under it, each token in pegboard's `TokensEditor` (a field for its kind, a colour's light and dark halves apart, a
token reset taken out so the theme's shows through, a drag one undo step). A widget's own goes through `apply`, so it
undoes; the library's is the app's to keep.

| File             | What it is                                                                                                                                                                                                                                                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ThemeTab.vue`   | The tab: whose theme, the tokens over the kit's first theme, and the font families offered first, the library's own from whichever plugin provides `fonts` (`families()`)                                                                                                                                                                                           |
| `tokenGroups.ts` | Every token a widget reads, Curlytail's and the kit's own, a font with the stack it falls back to; their groups, the kit's own first, then Colours (a rating's and a kicker's too), Card and Box, Type (each kind of text's: title-, subtitle-, body-, caption-, kicker-), Space and Shape; and the field each gets, a colour's, a font's for the font tokens alone |
