import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A color, picked as design tools do: the named colors first (a theme's, `swatches`, each `{ value, color, label }`: picking one gives its `value`, a token say), then recent ones, then any color on a saturation and brightness pad, a hue slider and an alpha slider, or typed as hex. `pick(value, options)` as it's picked: a drag's moves after its first come with `{ record: false }`, so a drag is one undo step.",
  props: {
    modelValue: 'The color now, which the pad, the sliders and the hex field start from.',
    swatches: 'The named colors shown first, each `{ value, color, label }`: picking one gives its `value`.',
    recent: 'Colors picked lately, shown after the named ones.',
    selected: "What's picked, when it isn't the color itself (a token whose color is `modelValue`): its swatch is ringed.",
  },
}
