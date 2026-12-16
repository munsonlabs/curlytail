import type { Variant, VariantRule } from '@curlytail/core'
import { SIZES, widthToSize } from '@curlytail/core/editing'
import { WIDTHS } from './options'

const holdsAt = (rule: VariantRule, width: number) =>
  (!rule.size?.length || rule.size.includes(widthToSize(width))) &&
  (rule.minWidth == null || width >= rule.minWidth) &&
  (rule.maxWidth == null || width <= rule.maxWidth)

const nearest = (widths: number[], to: number) => [...widths].sort((one, other) => Math.abs(one - to) - Math.abs(other - to))[0]

export function variantWidth(variant: Variant | undefined, width: number): number {
  const rule = variant?.when
  if (!rule || holdsAt(rule, width)) return width
  const presets = WIDTHS.map((each) => each.value).filter((each) => holdsAt(rule, each))
  const edges = [...SIZES.flatMap(({ min, max }) => [Math.max(min, 1), max ?? min]), rule.minWidth ?? 0, rule.maxWidth ?? 0]
  return (
    nearest(presets, width) ??
    nearest(
      edges.filter((each) => each > 0 && holdsAt(rule, each)),
      width,
    ) ??
    width
  )
}
