import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "One layer of a shadow, in `ShadowEditor`: its color, whether it falls outside or inside, its offsets, blur and spread. `v-model` is the layer, `{ inset, x, y, blur, spread, color }`, given back whole, a drag's moves after its first with `{ record: false }`.",
  props: {
    modelValue: 'The layer (`v-model`), `{ inset, x, y, blur, spread, color }`.',
    number: 'Which layer it is, counting from one, to name its fields for a screen reader.',
    units: 'The units its lengths take, the first the one a bare number is in.',
    swatches: 'The named colors its swatch offers first.',
    colorOf: "Turns a color's value into one to draw (a token into its color).",
  },
}
