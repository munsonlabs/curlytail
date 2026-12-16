import { withComponents } from '../components/blocks'
import { upgradeDefinition } from '../formats/definitions'
import { FIRST_DEFINITION_VERSION, WRITE_DEFINITION_VERSION } from '../formats/definitionSteps'
import { upgradeLayout } from '../formats/layouts'
import { FIRST_LAYOUT_VERSION, WRITE_LAYOUT_VERSION } from '../formats/layoutSteps'
import { validateLayout } from '../layouts/validate'
import type { AdmitOptions, Admitted, AdmittedLayout, Definition, Kit, LayoutDefinition } from '../types'
import { readDefinition } from './read'
import { validateDefinition } from './validate'

type Json = Record<string, unknown>

const isRecord = (value: unknown): value is Json => typeof value === 'object' && value !== null && !Array.isArray(value)

// Never as the newest, which it may not be: the first is the only version one written before versions could have been.
function assumeFirstVersion<Value extends Json>(value: Value, first: number): { versioned: Value; assumed: string[] } {
  if (typeof value.version === 'number') return { versioned: value, assumed: [] }
  return { versioned: { ...value, version: first }, assumed: [`It said no version: read as version ${first}`] }
}

// Without a kit (a kit's own templates, before it's in), only the format's steps: its renames wait for the kit.
function broughtIn(kit: Kit | undefined, versioned: Definition) {
  if (kit) return readDefinition(kit, versioned, { to: WRITE_DEFINITION_VERSION })
  const { value, changes, problem } = upgradeDefinition(versioned, { to: WRITE_DEFINITION_VERSION })
  return { definition: value, changes, problem }
}

export function admit(kit: Kit | undefined, value: unknown, { library = [], check = true }: AdmitOptions = {}): Admitted {
  if (!isRecord(value) || !isRecord(value.root))
    return { definition: value as Definition, changes: [], problems: [{ message: 'Not a widget: a widget needs a root' }] }
  const { versioned, assumed } = assumeFirstVersion(value, FIRST_DEFINITION_VERSION)
  const { definition, changes } = broughtIn(kit, versioned as unknown as Definition)
  const problems = check && kit ? validateDefinition(withComponents(kit, library), definition) : []
  return { definition, changes: [...assumed, ...changes], problems }
}

export function admitLayout(kit: Kit | undefined, value: unknown, { library, check = true }: AdmitOptions = {}): AdmittedLayout {
  if (!isRecord(value) || !Array.isArray(value.sections))
    return { layout: value as unknown as LayoutDefinition, changes: [], problems: [{ message: 'Not a layout: a layout needs sections' }] }
  const { versioned, assumed } = assumeFirstVersion(value, FIRST_LAYOUT_VERSION)
  const { value: layout, changes } = upgradeLayout(versioned as unknown as LayoutDefinition, { to: WRITE_LAYOUT_VERSION })
  const problems = check && kit ? validateLayout(kit, layout, { definitions: library }) : []
  return { layout, changes: [...assumed, ...changes], problems }
}
