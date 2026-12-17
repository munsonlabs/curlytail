import type { Definition, NodeOverride, Variant, VariantRule } from '@curlytail/core'

const variantsOf = (draft: Definition) => (draft.variants ??= [])
const tidy = (draft: Definition) => {
  if (!draft.variants?.length) delete draft.variants
}

export function addVariant(draft: Definition): string {
  let n = 1
  while (draft.variants?.some((variant) => variant.id === `variant-${n}`)) n++
  variantsOf(draft).push({ id: `variant-${n}`, when: {}, overrides: {} })
  return `variant-${n}`
}

export function removeVariant(draft: Definition, id: string): void {
  draft.variants = draft.variants?.filter((variant) => variant.id !== id)
  tidy(draft)
}

export function moveVariant(draft: Definition, id: string, by: number): void {
  const list = variantsOf(draft)
  const at = list.findIndex((variant) => variant.id === id)
  const to = at + by
  if (at < 0 || to < 0 || to >= list.length) return
  ;[list[at], list[to]] = [list[to]!, list[at]!]
}

// No spaces: a widget names the variants it draws, one of each group's, separated by them.
const isName = (name: string) => !!name && !/\s/.test(name)

export function renameVariant(draft: Definition, id: string, next: string): void {
  const variant = draft.variants?.find((each) => each.id === id)
  if (variant && isName(next) && !draft.variants?.some((each) => each.id === next)) variant.id = next
}

export function setGroup(draft: Definition, id: string, group: string): void {
  const variant = draft.variants?.find((each) => each.id === id)
  if (!variant) return
  if (isName(group)) variant.group = group
  else if (!group) delete variant.group
}

export const groupsOf = (variants: readonly Variant[]): string[] => [
  ...new Set(variants.flatMap((variant) => (variant.group ? [variant.group] : []))),
]

export function setRule(draft: Definition, id: string, part: Partial<VariantRule>): void {
  const variant = draft.variants?.find((each) => each.id === id)
  if (!variant) return
  const when: Record<string, unknown> = { ...variant.when, ...part }
  for (const [key, value] of Object.entries(when)) if (value === undefined || (Array.isArray(value) && !value.length)) delete when[key]
  variant.when = when as VariantRule
}

export const hasRule = (variant: Variant) => Object.keys(variant.when ?? {}).length > 0

export function setOverrideProp(draft: Definition, id: string, nodeId: string, name: string, value: unknown): void {
  const variant = draft.variants?.find((each) => each.id === id)
  if (!variant) return
  const overrides = (variant.overrides ??= {})
  const override: NodeOverride = overrides[nodeId] ?? {}
  const { [name]: _replaced, ...props } = override.props ?? {}
  const next = value === undefined ? props : { ...props, [name]: value }
  if (Object.keys(next).length) override.props = next
  else delete override.props
  if (Object.keys(override).length) overrides[nodeId] = override
  else delete overrides[nodeId]
}

export const hiddenIn = (variant: Variant | undefined): string[] =>
  Object.entries(variant?.overrides ?? {}).flatMap(([nodeId, override]) => (override.hidden ? [nodeId] : []))

export function unhide(draft: Definition, id: string, nodeId: string): void {
  const overrides = draft.variants?.find((each) => each.id === id)?.overrides
  const override = overrides?.[nodeId]
  if (!overrides || !override) return
  delete override.hidden
  if (!Object.keys(override).length) delete overrides[nodeId]
}
