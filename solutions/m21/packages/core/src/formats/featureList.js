const listOf = (value) => (Array.isArray(value) ? value : [])

/**
 * Every format feature: a field an older Curlytail would ignore, and so draw wrong without a word, each
 * `{ id, kind, describe, usedBy(value) }`, `kind` what it's a field of (`layout` or `definition`). Only ever appended:
 * a build says the features it knows by id, so taking one away would have it refuse what it once drew.
 */
export const FEATURES = [
  {
    id: 'layout-widths',
    kind: 'layout',
    describe: "Widgets whose items take a row of their own wherever they fall (the layout's widths)",
    usedBy: (layout) => Object.values(layout.widths ?? {}).includes('full'),
  },
  {
    id: 'section-bands',
    kind: 'layout',
    describe: "A band behind a section's slots (its style), or a variant's",
    usedBy: (layout) =>
      listOf(layout.sections).some((section) => section?.style) ||
      listOf(layout.variants).some((variant) => Object.values(variant?.overrides ?? {}).some((override) => override?.style)),
  },
]
