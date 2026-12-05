import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A colour, picked as design tools do: the named colours first (a theme's, `swatches`, each `{ value, colour, label }`: picking one gives its `value`, a token say), then recent ones, then any colour on a saturation and brightness pad, a hue slider and an alpha slider, or typed as hex. `pick(value, options)` as it's picked: a drag's moves after its first come with `{ record: false }`, so a drag is one undo step.",
  props: {
    modelValue: 'The colour now, which the pad, the sliders and the hex field start from.',
    swatches: 'The named colours shown first, each `{ value, colour, label }`: picking one gives its `value`.',
    recent: 'Colours picked lately, shown after the named ones.',
    selected: "What's picked, when it isn't the colour itself (a token whose colour is `modelValue`): its swatch is ringed.",
  },
}
