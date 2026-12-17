import { LAYOUT_VERSION } from '../formats/layouts.js'
import { featureIssue, unknownFeatures } from '../formats/features.js'
import { versionIssue } from '../formats/steps.js'
import { BREAKPOINTS } from './screens.js'
import { allSlots, sectionsOf } from './sections.js'

/** What's wrong with a slot's span at each breakpoint: a whole number of the layout's columns. */
const spanProblems = (span, columns) =>
  Object.entries(span ?? {}).flatMap(([breakpoint, value]) => {
    if (!BREAKPOINTS.includes(breakpoint)) return [`Unknown breakpoint "${breakpoint}" (it's sm, md or lg: a phone, a tablet, a desktop)`]
    return Number.isInteger(value) && value >= 1 && value <= columns ? [] : [`Span at ${breakpoint} must be 1 to ${columns}`]
  })

/** The widgets a slot names that the library hasn't got, when `widgets` says which it has. */
const widgetProblems = (slot, widgets) =>
  widgets ? [slot.widget, ...(slot.fill?.widgets ?? []).map((entry) => entry?.widget)].filter((id) => id && !widgets.has(id)).map((id) => `Unknown widget "${id}"`) : []

/**
 * Every problem with a layout, `{ message, section?, slot? }`, as a widget's validation answers them: none means it
 * draws as written. Given the library's widgets as `definitions`, a slot naming another is one. Never throws.
 */
export function validateLayout(kit, layout, { definitions } = {}) {
  const problems = []
  const at = (where) => (message) => problems.push({ message, ...where })
  const columns = layout.columns ?? 12
  const widgets = definitions && new Set(definitions.map((definition) => definition.id))
  if (layout.version !== LAYOUT_VERSION) at({})(versionIssue('layout', layout.version, LAYOUT_VERSION))
  const features = featureIssue(unknownFeatures(layout, 'layout'))
  if (features) at({})(features)
  if (!allSlots(layout).length) return [...problems, { message: 'A layout needs slots' }]

  const seen = new Set()
  const pinned = new Map()
  sectionsOf(layout).forEach((section, index) => {
    for (const slot of section.slots ?? []) {
      if (!slot.id) {
        at({ section: index })('A slot needs an id')
        continue
      }
      const atSlot = at({ slot: slot.id })
      if (seen.has(slot.id)) atSlot(`Duplicate slot "${slot.id}"`)
      seen.add(slot.id)
      ;[...spanProblems(slot.span, columns), ...widgetProblems(slot, widgets)].forEach(atSlot)
      if (slot.pin === undefined) continue
      // One item goes in one place: pinned again, it'd be found gone.
      const first = pinned.get(slot.pin)
      if (first) atSlot(`Item "${slot.pin}" is pinned in "${first}" already`)
      else pinned.set(slot.pin, slot.id)
    }
  })
  return problems
}
