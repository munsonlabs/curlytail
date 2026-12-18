import { FIRST_DEFINITION_VERSION, WRITE_DEFINITION_VERSION } from '../formats/definitions.js'
import { FIRST_LAYOUT_VERSION, upgradeLayout, WRITE_LAYOUT_VERSION } from '../formats/layouts.js'
import { validateLayout } from '../layouts/validate.js'
import { readDefinition } from './read.js'
import { validateDefinition } from './validate.js'

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)

// Never as the newest, which it may not be: the first is the only version one written before versions could have been.
function assumeFirstVersion(value, first) {
  if (typeof value.version === 'number') return { versioned: value, assumed: [] }
  return { versioned: { ...value, version: first }, assumed: [`It said no version: read as version ${first}`] }
}

/**
 * A widget from outside (pasted, a file, a template), brought in the one way: no `version` read as the first, brought
 * up to the version an editor writes, and checked. `{ definition, changes, problems }`, `problems` none with
 * `check: false`. What isn't a widget is a problem, never thrown.
 */
export function admit(kit, value, { check = true } = {}) {
  if (!isRecord(value) || !isRecord(value.root)) return { definition: value, changes: [], problems: [{ message: 'Not a widget: a widget needs a root' }] }
  const { versioned, assumed } = assumeFirstVersion(value, FIRST_DEFINITION_VERSION)
  const { definition, changes } = readDefinition(kit, versioned, { to: WRITE_DEFINITION_VERSION })
  const problems = check ? validateDefinition(kit, definition) : []
  return { definition, changes: [...assumed, ...changes], problems }
}

/** A layout from outside, brought in as a widget is: `{ layout, changes, problems }`. */
export function admitLayout(kit, value, { library, check = true } = {}) {
  if (!isRecord(value) || !Array.isArray(value.sections)) return { layout: value, changes: [], problems: [{ message: 'Not a layout: a layout needs sections' }] }
  const { versioned, assumed } = assumeFirstVersion(value, FIRST_LAYOUT_VERSION)
  const { value: layout, changes } = upgradeLayout(versioned, { to: WRITE_LAYOUT_VERSION })
  const problems = check ? validateLayout(kit, layout, { definitions: library }) : []
  return { layout, changes: [...assumed, ...changes], problems }
}
