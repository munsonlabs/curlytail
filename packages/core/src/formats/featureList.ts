import type { Feature, SectionOverride } from '../types'

const hasBand = (override: unknown): boolean => !!(override as SectionOverride | null)?.style

const listOf = <Item>(value: Item[] | undefined): Item[] => (Array.isArray(value) ? value : [])

// Only ever appended: a build says the features it knows by id, so taking one away would have it refuse what it once drew.
export const FEATURES: readonly Feature[] = [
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
      listOf(layout.variants).some((variant) => Object.values(variant?.overrides ?? {}).some(hasBand)),
  },
]
