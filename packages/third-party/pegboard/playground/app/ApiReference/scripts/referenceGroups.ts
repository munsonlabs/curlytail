import type { Reference } from '../../../lib/api'

export interface ReferenceRow {
  name: string
  /** Its type as written, unless it's a union of strings: then those are its `options`. */
  type?: string
  options?: string[]
  default?: string
  required?: boolean
  text: string
}

export type ReferenceGroupId = 'props' | 'params' | 'events' | 'slots' | 'cssVariables' | 'exposed'

export interface ReferenceGroup {
  id: ReferenceGroupId
  label: string
  rows: ReferenceRow[]
  /** Shown folded until it's opened: what only matters when theming. */
  folded?: boolean
}

const MODEL_TEXT = 'Two-way: read it, and it updates as it’s changed.'

// `undefined` is what any prop left out is: no default worth a badge.
const shownDefault = (written: string) => (written && written !== 'undefined' ? written : undefined)

function allGroups(part: Reference): ReferenceGroup[] {
  if (part.kind === 'function') {
    return [{ id: 'params', label: 'Parameters', rows: part.params.map((param) => ({ name: param.name, type: param.type, text: param.text })) }]
  }
  return [
    {
      id: 'props',
      label: 'Props',
      rows: [
        ...part.models.map((model) => ({ name: model.name, type: model.type, text: model.text || MODEL_TEXT })),
        ...part.props.map((prop) => ({
          name: prop.name,
          type: prop.options ? undefined : prop.type,
          options: prop.options,
          default: shownDefault(prop.default),
          required: prop.required,
          text: prop.text,
        })),
      ],
    },
    { id: 'events', label: 'Events', rows: part.events.map((event) => ({ ...event, name: `@${event.name}` })) },
    { id: 'slots', label: 'Slots', rows: part.slots.map((slot) => ({ ...slot, name: `#${slot.name}` })) },
    { id: 'cssVariables', label: 'CSS variables', rows: part.cssVariables.map((each) => ({ ...each })), folded: true },
    { id: 'exposed', label: 'Exposed', rows: part.exposed.map((each) => ({ ...each })) },
  ]
}

/** A part's reference as labelled groups, each only if it has rows whose names have `query` in them. */
export function referenceGroups(part: Reference, query = ''): ReferenceGroup[] {
  const wanted = query.trim().toLowerCase()
  return allGroups(part)
    .map((group) => ({ ...group, rows: group.rows.filter((row) => row.name.toLowerCase().includes(wanted)) }))
    .filter((group) => group.rows.length)
}
