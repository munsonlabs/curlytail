/**
 * What a container's slots take. A block names its slots, each with what it takes, in one place:
 * `slots: { header: {}, footer: { accepts: ['Button'] } }`, and `default` for where children with no `slot` go, when
 * that has rules too. A slot's `accepts` lists the block types it takes; any, when it doesn't say.
 */
export const DEFAULT_SLOT = 'default'

/** The slot a child goes in: the one it names, or the default when it names none (`""` too). */
export const slotOf = (child) => child.slot || DEFAULT_SLOT

/** A slot's rules, by its name (the default, with none). */
export const slotRule = (spec, slot) => spec?.slots?.[slot || DEFAULT_SLOT]

/** A block's named slots, not its default: what a child's `slot` may name. */
export const slotNames = (spec) => Object.keys(spec?.slots ?? {}).filter((name) => name !== DEFAULT_SLOT)

/** Whether `slot` of a block (its default, with none) takes a block of `type`. */
export function slotAccepts(spec, slot, type) {
  const accepts = slotRule(spec, slot)?.accepts
  return !accepts || accepts.includes(type)
}
