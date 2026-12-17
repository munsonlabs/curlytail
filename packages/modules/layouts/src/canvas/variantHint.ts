import type { LayoutDefinition } from '@curlytail/core'
import type { Pinned } from '../types'

export type VariantHint = { editing: string } | { base: true } | { drawn: string } | { none: true }

export function variantHint(layout: LayoutDefinition, pinned: Pinned, drawnWith: string): VariantHint | undefined {
  if (pinned !== 'auto' && pinned !== 'base') return { editing: pinned }
  if (!layout.variants?.length) return undefined
  if (pinned === 'base') return { base: true }
  return drawnWith && drawnWith !== 'base' ? { drawn: drawnWith } : { none: true }
}
