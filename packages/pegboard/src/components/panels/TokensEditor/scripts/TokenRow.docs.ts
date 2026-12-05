import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "One token in `TokensEditor`: its name, and its value in the field that fits its `kind`, empty while it keeps the theme's (`before`, shown in its place). A colour has a swatch to pick it with and can be split into a light and a dark value; a size is a `NumberField`; a font suggests `fonts`; a shadow or a gradient opens its editor. `v-model` is its value, undefined to keep the theme's.",
  props: {
    token: 'The token: `{ name, description?, units?, fallback? }`.',
    kind: 'What kind of value it is: `colour`, `size`, `font`, `shadow`, `gradient` or `text`.',
    before: "The theme's value, shown while it has none of its own.",
    fonts: 'The font families a font token suggests.',
    swatches: "The named colours a colour's picker offers first.",
    colourOf: 'Turns a value into a colour to draw.',
    lightDark: 'Whether a colour can be split into a light and a dark value.',
    scope: "What its field is named for, after the token's name, for a screen reader (`accent for every widget`).",
  },
  models: { modelValue: "Its value here, or undefined while it keeps the theme's." },
}
