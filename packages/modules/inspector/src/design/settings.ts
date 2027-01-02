import type { Definition } from '@curlytail/core'
import { isComponent } from '@curlytail/core/definitions'

export interface Setting {
  name: string
  value: boolean | number | string
  control: 'switch' | 'number' | 'text'
}

const controlFor = (value: unknown): Setting['control'] => (typeof value === 'boolean' ? 'switch' : typeof value === 'number' ? 'number' : 'text')

// A component has none: the widget using it has its state.
export const settingsOf = (definition: Definition | undefined): Setting[] =>
  isComponent(definition) ? [] : Object.entries(definition?.state ?? {}).map(([name, value]) => ({ name, value, control: controlFor(value) }))

// A number field's words are read as a number, and kept as they were when they aren't one.
export function withSetting(definition: Definition, name: string, value: boolean | string): Definition {
  const was = definition.state?.[name]
  const next = typeof was === 'number' ? Number(value) : value
  return { ...definition, state: { ...definition.state, [name]: typeof next === 'number' && Number.isNaN(next) ? was! : next } }
}
