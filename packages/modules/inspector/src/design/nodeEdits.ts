import type { Definition } from '@curlytail/core'
import { bindProp, isOverridden, overridable, resetField, setField } from '../model/fields'
import type { Field } from '../types'

export interface NodeEdits {
  set(field: Field, key: string | undefined, value: unknown): void
  setAll(field: Field, values: Record<string, unknown>): void
  reset(field: Field, key?: string): void
  overridden(field: Field, key?: string): boolean
  editable(field: Field): boolean
  bindProp(name: string, path: string | undefined): void
  bindStyle(property: string, path: string | undefined): void
  resetProp(name: string): void
}

// Every edit a section makes to one node, in the pinned variant when there is one, each handed to `change`.
export function nodeEdits(definition: Definition, variant: string | undefined, id: string, change: (next: Definition) => void): NodeEdits {
  const changed = (next: Definition) => next !== definition && change(next)
  return {
    set: (field, key, value) => changed(setField(definition, variant, id, field, key, value)),
    setAll: (field, values) =>
      changed(Object.entries(values).reduce((next, [key, value]) => setField(next, variant, id, field, key, value), definition)),
    reset: (field, key) => changed(resetField(definition, variant, id, field, key)),
    overridden: (field, key) => isOverridden(definition, variant, id, field, key),
    editable: (field) => !variant || overridable(field),
    bindProp: (name, path) => changed(bindProp(definition, variant, id, name, path)),
    bindStyle: (property, path) => changed(setField(definition, variant, id, 'bindStyle', property, path || undefined)),
    resetProp: (name) => changed(resetField(resetField(definition, variant, id, 'props', name), variant, id, 'bind', name)),
  }
}
