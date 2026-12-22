# docs/src/sample

The home page's sample: a small recipes kit, a widget of it, and the code the home page shows, each file real code the
site's types and tests check. How it works draws the widget live.

`virtual:docs-samples` gives the three files shown as code, highlighted: `kit.ts`, `recipe-card.json` and
`RecipePage.vue`. `markdown/samples.ts` names them, each with the name it's shown under.

| File               | What it is                                                                             |
| ------------------ | -------------------------------------------------------------------------------------- |
| `kit.ts`           | The recipes kit: one source, a recipe, and its own block; the second step's code       |
| `Difficulty.vue`   | The kit's own block, a recipe's difficulty as three dots                               |
| `recipe-card.json` | The widget how it works draws and shows: a card with a variant for narrow and for wide |
| `recipe.ts`        | What a recipe is, and the one it draws, its photo in `public/landing/`                 |
| `RecipePage.vue`   | Drawing what's live with `createLibraryLoader` and `<Widget>`; the last step's code    |

- `test/landing.spec.ts` validates the widget against the kit, so an edit to either that breaks it fails.
- What's shown is each file as it is, so a change here changes the home page.
