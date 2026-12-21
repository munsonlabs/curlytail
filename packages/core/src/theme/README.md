# core/src/theme

How widgets look: tokens (named CSS variables), themes (sets of their values), and every token's default.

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

**`tokens.ts`.** **Scales** are colours, type sizes, space, radii and shadows. **Roles** say what a value is for
(`gap`, `card-padding`), and point at a scale. `kitTokens` adds a kit's own, and `tokenVars` names each as CSS does,
with `--w-` before it.

**`stableTokens.ts`** is for an editor (`./editing`). It's a module of its own, so a reader's page never loads the list.

**`blockTokens.ts`** is for an editor (`./editing`). It answers Curlytail's tokens named for one of its blocks (a Card's
`card-bg`, `card-padding`, …), then those the block's spec gives.

**`styles.css`**, in order:

1. every token's default on `.w-root` and `.w-layout` (for a section's band), at zero specificity;
2. the root's own CSS, with every node in it sized border-box;
3. a rule for each state and property a node's states change (`.w-hover-color:hover`). It reads its custom property
   (`--ws-hover-color`) over the node's inline style. Hover applies only where there's a pointer, and pressed comes last
   so it wins. It eases between them unless the reader asked for less motion.

`index.ts` imports it, so a package reading core from source has it. The build gathers it into `dist/style.css`, which
an app imports itself (`@curlytail/core/style.css`). `styles.d.css.ts` types the import for a package reading core from
source.

**`themes.ts`.** `defineTheme` checks a theme, `{ id, label?, dark?, scheme?, values }`, its values by token name.
`lightTheme` changes nothing, and names `darkTheme`, which sets the colours, as its partner.

**`scheme.ts`.**

- `usePreferredScheme` follows the device through one media query, shared by every widget and listened to while any is
  drawn.
- `resolveScheme` is a widget's `scheme` prop, `light` or `dark`, else the device's.
- `themeScheme` is a theme's scheme: dark when it says so, or when another theme names it its `dark`.
- `themeForScheme` is the theme asked for (else the kit's first) when its scheme fits. Else it's its partner, found from
  either side. Else, for the kit's default alone, it's the kit's first theme of that scheme.

**`themeVars.ts`.** The root's `color-scheme` comes first, then the kit's own tokens' defaults with the theme's values
over them.

**`lightDark.ts`.** CSS resolves it by the widget's own `color-scheme`.

**`icons.ts`.** `iconSetOf` keeps what's well formed of a set. Its base is a set's id, or an address with `{name}` in it
(`isIconAddress`); its SVGs and names are by name. `withIcons` puts a library's set over the kit's, and answers the same
kit for the same set. There's no sigil here: the `./icon` entry draws it.

**`withVars.ts`.** It answers the same kit for the same vars, and the kit itself for none.

Values stack on a widget's root, and the last wins:

1. the defaults in `styles.css`;
2. the kit's own tokens' defaults;
3. its theme in the widget's scheme, with a library's vars over it when the kit is `withVars`'s;
4. the definition's `vars`;
5. the active variant's `vars`.

Each root sets its own `color-scheme`, so `light-dark()` picks its half per widget, not per page. A block reads only role
tokens and colours, never a value of its own. So a theme can retune a whole scale, and a widget can say its gap is
`var(--w-space-3)`, without either knowing the other's numbers. `test/theme/tokens.spec.ts` fails if `tokens.ts` and
`styles.css` drift apart, or any CSS, a block's `<style>` included, reads a token that doesn't exist.

**`lookUpdates.ts`** is for an editor (`./editing`). The template's look is the kit's: each token's default under its
first theme (`kitLook`). A library takes it as it starts from the template, kept beside its own values as a
`LookOrigin` (`lookOrigin`).

- `lookUpdates(vars, origin, now)` names each token whose value the template has changed since, then and now, with the
  library's own where it set one. There are none for a library that never took the template's look.
- A token the library never set already follows the template's, so there's nothing to pick. One it set to anything but
  the template's now is a clash (`isTokenClash`), its value kept or the template's taken.
- `updateLook(vars, updates, picks)` answers the library's values once it's taken the template's look. A clash picked
  for the template's is taken out of them, so it follows the template's.
