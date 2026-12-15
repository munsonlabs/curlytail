/**
 * A block's props renamed since a widget was written: the new prop says it was `renamedFrom: 'old'`, and a widget
 * written with the old name is read under the new one (`readDefinition`), set, bound or in a variant's override.
 */

/** The prop of `spec` a node's prop named `name` means: itself, the prop renamed from it, or undefined for neither. */
function currentProp(spec, name) {
  if (spec?.props?.[name]) return name
  return Object.entries(spec?.props ?? {}).find(([, prop]) => prop?.renamedFrom === name)?.[0]
}

/**
 * `values` (a node's `props` or `bind`) with each old name written under its new one, and the renames made,
 * `[from, to]`. A value already under the new name is kept, and the old one dropped.
 */
function renameValues(values, spec) {
  if (!values) return { values, renamed: [] }
  const renamed = []
  const next = {}
  for (const [name, value] of Object.entries(values)) {
    const now = currentProp(spec, name)
    if (now === undefined || now === name) {
      next[name] = value
      continue
    }
    renamed.push([name, now])
    if (!(now in values)) next[now] = value
  }
  return { values: renamed.length ? next : values, renamed }
}

/** A node, or a variant's override of one, with its props renamed: the same part when nothing was. */
function renamePart(part, spec, where) {
  const props = renameValues(part.props, spec)
  const bind = renameValues(part.bind, spec)
  const renamed = [...props.renamed, ...bind.renamed]
  if (!renamed.length) return { part, changes: [] }
  const next = { ...part }
  if (props.renamed.length) next.props = props.values
  if (bind.renamed.length) next.bind = bind.values
  return { part: next, changes: renamed.map(([from, to]) => `${spec.type}'s "${from}" is "${to}"${where}`) }
}

/**
 * `definition` with every prop its kit's blocks have renamed read under the new name: `{ definition, changes }`, the
 * same definition when nothing was renamed. Never changes the one it's given.
 */
export function renamedProps(kit, definition) {
  const changes = []
  const specs = {}
  const visit = (node) => {
    const spec = kit.blocks[node.type]
    specs[node.id] = spec
    const children = node.children?.map(visit)
    const renamed = spec ? renamePart(node, spec, '') : { part: node, changes: [] }
    changes.push(...renamed.changes)
    const changedChildren = children?.some((child, i) => child !== node.children[i])
    if (!changedChildren) return renamed.part
    return { ...renamed.part, children }
  }
  const root = visit(definition.root)

  let variantsChanged = false
  const variants = definition.variants?.map((variant) => {
    let overridesChanged = false
    const overrides = Object.fromEntries(
      Object.entries(variant.overrides ?? {}).map(([id, override]) => {
        const renamed = specs[id] ? renamePart(override, specs[id], ` in variant "${variant.id}"`) : { part: override, changes: [] }
        changes.push(...renamed.changes)
        if (renamed.part !== override) overridesChanged = true
        return [id, renamed.part]
      }),
    )
    if (!overridesChanged) return variant
    variantsChanged = true
    return { ...variant, overrides }
  })

  if (root === definition.root && !variantsChanged) return { definition, changes: [] }
  return { definition: { ...definition, root, ...(variantsChanged && { variants }) }, changes }
}
