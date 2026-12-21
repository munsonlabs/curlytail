import { hashText } from '../../library/format'
import type { TemplateOrigin, TemplateUpdate, Templated } from '../../types'
import { clone } from '../tree'
import { isRecord } from '../isRecord'
import { keysInOrder } from './units'

export const isTemplateOrigin = (value: unknown): value is TemplateOrigin<Templated> =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  value.id !== '' &&
  typeof value.fingerprint === 'string' &&
  isRecord(value.base) &&
  (isRecord(value.base.root) || Array.isArray(value.base.sections))

export function withoutTemplate<Item extends Templated>(item: Item): Item {
  if (!('template' in item)) return item
  const { template: _origin, ...rest } = item
  return rest as Item
}

const asText = (item: Templated) => JSON.stringify(keysInOrder(withoutTemplate(item)))

const cloned = <Item extends Templated>(item: Item): Item => clone(withoutTemplate(item))

export const fingerprint = (item: Templated): string => hashText(asText(item))

export const rebaseOnTemplate = <Item extends Templated>(item: Item, template: Item): Item => ({
  ...cloned(item),
  template: { id: template.id, fingerprint: fingerprint(template), base: cloned(template) },
})

export const copyFromTemplate = <Item extends Templated>(template: Item): Item => rebaseOnTemplate(template, template)

// The copy is compared with its base as text, not by fingerprint: a clash would update a copy someone has edited.
export function templateUpdate<Item extends Templated>(draft: Item, template: readonly Item[]): TemplateUpdate<Item> | undefined {
  const origin = draft.template
  if (!isTemplateOrigin(origin)) return undefined
  const now = template.find((each) => each.id === origin.id)
  if (!now) return { gone: true }
  if (fingerprint(now) === origin.fingerprint) return undefined
  return { gone: false, now, edited: asText(draft) !== asText(origin.base) }
}

// What's put back in a copy's place (its live version, an earlier one) is still that copy.
export const keepingTemplate = <Item extends Templated>(draft: Item | undefined, replacement: Item): Item =>
  draft?.template ? ({ ...withoutTemplate(replacement), template: draft.template } as Item) : replacement
