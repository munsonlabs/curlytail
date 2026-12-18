import { findNode } from '../tree.js'
import { applyVariant, BASE_VARIANT, SIZES } from '../variants.js'
import { hasTest } from '../match.js'
import { scopeOf } from '../paths.js'
import { ifIssues, validateTree } from './tree.js'

/** What's wrong with each variant: its id and group, its rule, its overrides, and the tree it draws (only what's new to it). */
export function validateVariants(kit, definition, baseIssues) {
  const issues = []
  const ids = new Set()
  const known = new Set(baseIssues.map((i) => `${i.nodeId}|${i.message}`))

  for (const variant of definition.variants ?? []) {
    const at = (message, nodeId) => issues.push({ variant: variant.id, nodeId, message })
    if (variant.id === BASE_VARIANT || ids.has(variant.id)) at(`Variant id "${variant.id}" is reserved or already used`)
    else if (/\s/.test(variant.id)) at(`"${variant.id}" has a space: a widget names the variants it draws separated by them`)
    ids.add(variant.id)
    if (variant.group !== undefined && !(typeof variant.group === 'string' && /^\S+$/.test(variant.group))) at('A variant’s group is a name, with no spaces')

    const rule = variant.when
    if (hasTest(rule?.if)) ifIssues(scopeOf(kit, definition, definition.root.id), rule.if, 'rule').forEach((message) => at(message))
    if (rule?.size != null && !Array.isArray(rule.size)) at('"when.size" is a list of sizes')
    else for (const size of rule?.size ?? []) if (!SIZES.some((s) => s.size === size)) at(`Unknown size "${size}"`)
    if (rule?.scheme !== undefined && rule.scheme !== 'light' && rule.scheme !== 'dark') at(`Unknown scheme "${String(rule.scheme)}": a rule tests "light" or "dark"`)

    for (const [nodeId, override] of Object.entries(variant.overrides ?? {})) {
      const node = findNode(definition.root, nodeId)
      if (!node) {
        at("Overrides a node that doesn't exist", nodeId)
        continue
      }
      for (const id of override.order ?? []) if (!node.children?.some((c) => c.id === id)) at(`Orders "${id}", which isn't a child`, nodeId)
    }

    // Overrides can rebind anything, so check the tree this variant draws; report only what's new to it.
    for (const issue of validateTree(kit, applyVariant(definition, variant.id))) {
      if (!known.has(`${issue.nodeId}|${issue.message}`)) issues.push({ ...issue, variant: variant.id })
    }
  }
  return issues
}
