import type { LayoutDefinition, LayoutVariant } from '@curlytail/core'
import { clone, freeId } from '@curlytail/core/editing'
import type { EditedLayout } from '../types'

export const variantOf = (layout: LayoutDefinition, variant: string | undefined): LayoutVariant | undefined =>
  variant ? layout.variants?.find((each) => each.id === variant) : undefined

export function addVariant(layout: LayoutDefinition): EditedLayout {
  const next = clone(layout)
  const variants = next.variants ?? []
  const id = freeId(new Set(variants.map((each) => each.id)), 'variant')
  next.variants = [...variants, { id, label: `Variant ${variants.length + 1}` }]
  return { layout: next, id }
}

export function patchVariant(layout: LayoutDefinition, id: string, change: Partial<Omit<LayoutVariant, 'id'>>): LayoutDefinition {
  if (!variantOf(layout, id)) return layout
  const next = clone(layout)
  next.variants = next.variants!.map((each) => (each.id === id ? { ...each, ...change } : each))
  return next
}

export function removeVariant(layout: LayoutDefinition, id: string): LayoutDefinition {
  if (!variantOf(layout, id)) return layout
  const next = clone(layout)
  next.variants = next.variants!.filter((each) => each.id !== id)
  if (!next.variants.length) delete next.variants
  return next
}
