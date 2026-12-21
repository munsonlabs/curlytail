import { hashText } from '../library/format'
import type { Definition, TemplateOrigin, TemplateUpdate } from '../types'
import { clone } from './tree'

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

export const isTemplateOrigin = (value: unknown): value is TemplateOrigin =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  value.id !== '' &&
  typeof value.fingerprint === 'string' &&
  isRecord(value.base) &&
  isRecord(value.base.root)

export function withoutTemplate(definition: Definition): Definition {
  if (!('template' in definition)) return definition
  const { template: _origin, ...rest } = definition
  return rest
}

// Keys sorted at every level, so a widget saved with its keys in another order reads the same.
function keysInOrder(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(keysInOrder)
  if (!isRecord(value)) return value
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, keysInOrder(value[key])]),
  )
}

const asText = (definition: Definition) => JSON.stringify(keysInOrder(withoutTemplate(definition)))

export const fingerprint = (definition: Definition): string => hashText(asText(definition))

export function copyFromTemplate(widget: Definition): Definition {
  const copy = clone(withoutTemplate(widget))
  return { ...copy, template: { id: widget.id, fingerprint: fingerprint(widget), base: clone(copy) } }
}

// The copy is compared with its base as text, not by fingerprint: a clash would update a copy someone has edited.
export function templateUpdate(draft: Definition, template: readonly Definition[]): TemplateUpdate | undefined {
  const origin = draft.template
  if (!isTemplateOrigin(origin)) return undefined
  const widget = template.find((each) => each.id === origin.id)
  if (!widget) return { gone: true }
  if (fingerprint(widget) === origin.fingerprint) return undefined
  return { gone: false, widget, edited: asText(draft) !== asText(origin.base) }
}

// What's put back in a copy's place (its live version, an earlier one) is still that copy.
export const keepingTemplate = (draft: Definition | undefined, replacement: Definition): Definition =>
  draft?.template ? { ...withoutTemplate(replacement), template: draft.template } : replacement
