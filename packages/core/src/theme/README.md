# core/src/theme

How widgets look: tokens (named CSS variables), themes (sets of their values), and every token's default. For a user:
[Tokens and themes](https://curlytail-docs.pages.dev/core/concepts/tokens-and-themes).

| File              | What it does                                                                          |
| ----------------- | ------------------------------------------------------------------------------------- |
| `tokens.ts`       | `tokens`, every one Curlytail's blocks read, in two tiers: scales and roles           |
| `stableTokens.ts` | `STABLE_TOKENS`, those a block of a library's own can rely on reading                 |
| `blockTokens.ts`  | `blockTokens(kit, type)`: a block's own tokens by name, for an editor                 |
| `styles.css`      | Every token's default, the root's own CSS, and a rule for each state a node can be in |
| `themes.ts`       | `defineTheme`, `lightTheme` and `darkTheme`                                           |
| `scheme.ts`       | Light or dark: the device's scheme, a widget's, and the theme that fits it            |
| `themeScheme.ts`  | `themeScheme(kit, theme)`: whether a theme is light or dark, with nothing of Vue's    |
| `themeVars.ts`    | `themeVars(kit, theme, scheme)`: a widget root's look, as CSS variables               |
| `lightDark.ts`    | `lightDark(light, dark)`: a value with a half for each scheme, `light-dark(…)`        |
| `icons.ts`        | A kit's icon set, `{ base, custom, map }`, and `withIcons(kit, icons)`                |
| `withVars.ts`     | `withVars(kit, vars)`: the kit with a library's values over every one of its themes   |
| `lookUpdates.ts`  | A library's look against the template's: each token it's changed since, and taking it |

## Changing it

- **Values stack on a widget's root**, the last winning: `styles.css`'s defaults, the kit's own tokens' defaults, its
  theme in the widget's scheme (with a library's vars over it, `withVars`), the definition's `vars`, then the variant's.
- Each root sets its own `color-scheme`, so `light-dark()` picks its half per widget, not per page.
- **A block reads only role tokens and colours**, never a value of its own, so a theme can retune a whole scale without
  either knowing the other's numbers. `test/theme/tokens.spec.ts` fails if `tokens.ts` and `styles.css` drift apart, or
  any CSS reads a token that doesn't exist.
- `styles.css` sets defaults at zero specificity. A state's rule reads its custom property over the node's inline style,
  hover only where there's a pointer, pressed last so it wins, eased unless the reader asked for less motion.
- `index.ts` imports `styles.css`, so a package reading core from source has it. The build gathers it into
  `dist/style.css`, which an app imports itself. `styles.d.css.ts` types the import.
- `stableTokens.ts`, `blockTokens.ts` and `lookUpdates.ts` are for an editor (`./editing`), modules of their own so a
  reader's page never loads them.
- `withIcons` and `withVars` answer the same kit for the same set or vars, so a widget isn't redrawn for nothing.
  There's no sigil here: the `./icon` entry draws icons.
- `lookUpdates` has nothing to pick for a token the library never set, as it already follows the template's.
