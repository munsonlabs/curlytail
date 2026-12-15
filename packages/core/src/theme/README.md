# core/src/theme

How widgets look: tokens (named CSS variables), themes (sets of their values), and every token's default.

| File           | What it does                                                                                                                                                                                                                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `tokens.ts`    | `tokens`, every one Curlytail's blocks read, in two tiers: **scales** (colours, type sizes, space, radii, shadows) and **roles** (what a value is for: `gap`, `card-padding`), which point at a scale. `kitTokens` adds a kit's own; `tokenVars` names each as CSS does, `--w-` before it. |
| `styles.css`   | Every token's default on `.w-root`, at zero specificity, then the root's own CSS and every node in it sized border-box. `index.ts` imports it, so an app drawing a widget has it; `styles.d.css.ts` types that import for a package reading core from source.                              |
| `themes.ts`    | `defineTheme` checks a theme, `{ id, label?, dark?, scheme?, values }`, its values by token name; `lightTheme` changes nothing, and names `darkTheme`, which sets the colours, as its partner.                                                                                             |
| `themeVars.ts` | `findTheme` picks a kit's theme by id, else its first; `themeVars` is the kit's own tokens' defaults with that theme's values over them, as CSS variables.                                                                                                                                 |
| `withVars.ts`  | `withVars(kit, vars)`: the kit with a library's values over every one of its themes, the same kit back for the same vars, and the kit itself for none.                                                                                                                                     |

Values stack on a widget's root, last wins: the defaults in `styles.css`, the kit's own tokens' defaults, its theme
(with a library's vars over it, when the kit is `withVars`'s), then the definition's `vars`. A block reads only role
tokens and colours, never a value of its own, so a theme can retune a whole scale and a widget can say its gap is
`var(--w-space-3)` without either knowing the other's numbers. `test/theme/tokens.spec.ts` fails if `tokens.ts` and
`styles.css` drift apart, or any CSS, a block's `<style>` included, reads a token that doesn't exist.
