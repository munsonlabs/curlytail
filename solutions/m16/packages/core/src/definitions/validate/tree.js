import { parseAction, scopeOf, withoutNot } from '../paths.js'
import { ifPath, singleTests, testIssue, testShapeIssue } from '../match.js'
import { slotAccepts, slotNames, slotOf } from '../slots.js'

/** What's wrong in a widget's tree, node by node: its blocks, props, bindings, actions, conditions and slots. */

const outOfScope = (path, problem = "isn't in scope") => `"${path}" ${problem}`

/**
 * What's wrong with an `if`: a node's condition, or a variant's rule (`role`), its shape and each test in it, read in
 * the node's scope (`typeOf`, `scopeOf`'s).
 */
export function ifIssues(typeOf, test, role) {
  const shape = testShapeIssue(test)
  if (shape) return [shape]
  return singleTests(test).flatMap((one) => singleTestIssues(typeOf, one, role))
}

/** What's wrong with one test: a path, or a condition on one. */
function singleTestIssues(typeOf, test, role) {
  const path = ifPath(test)
  const prefix = role === 'rule' ? 'Rule ' : ''
  if (typeof path !== 'string' || !withoutNot(path)) return [`${role === 'rule' ? 'Rule' : 'Condition'} needs a path`]
  const type = typeOf(path)
  if (!type) return [prefix + outOfScope(path)]
  if (type === 'action') return [`Can't use action "${path}" as a ${role}`]
  if (typeof test === 'string') return []
  const issue = testIssue(test.op, test.value)
  return issue ? [`${prefix}"${path}" ${issue}`] : []
}

/**
 * Every node's issues in a widget's tree, `{ nodeId, message, severity? }`. One check looks across the tree (a node id
 * used twice); the rest each look at one node, in the order a reader would fix them.
 */
export function validateTree(kit, definition) {
  const issues = []
  const seen = new Set()
  const visit = (node) => {
    const at = (message) => issues.push({ nodeId: node.id, message })
    if (seen.has(node.id)) at(`Duplicate node id "${node.id}"`)
    seen.add(node.id)

    const spec = kit.blocks[node.type]
    if (!spec) return at(`Unknown block "${node.type}"`)

    const scope = { node, spec, typeOf: scopeOf(kit, definition, node.id) }
    issues.push(...propIssues(scope))
    boundPropIssues(scope).forEach(at)
    eventIssues(scope).forEach(at)
    if (node.if) ifIssues(scope.typeOf, node.if, 'condition').forEach(at)
    if (node.children?.length && !spec.container) at(`${node.type} can't have children`)
    issues.push(...childSlotIssues(scope))
    node.children?.forEach(visit)
  }
  visit(definition.root)
  return issues
}

/** Why a prop's value isn't one its spec takes, or nothing. */
function valueIssue(prop, value) {
  if (prop.type === 'enum') return prop.options.includes(value) ? undefined : `is one of ${prop.options.join(', ')}`
  return typeof value === prop.type ? undefined : `is a ${prop.type}`
}

/**
 * `props`: each a value of its prop's type. One the block hasn't got is only a warning: it draws as if it weren't there
 * (a prop the block has since dropped, say).
 */
function propIssues({ node, spec }) {
  const issues = []
  for (const [name, value] of Object.entries(node.props ?? {})) {
    const prop = spec.props[name]
    if (!prop) issues.push({ nodeId: node.id, message: `${node.type} has no prop "${name}"`, severity: 'warning' })
    else if (valueIssue(prop, value)) issues.push({ nodeId: node.id, message: `${node.type}.${name} ${valueIssue(prop, value)}` })
  }
  return issues
}

/** `bind`: each a prop the block has and takes bound (its `accepts`), to a path in scope of a type it accepts. */
function boundPropIssues({ node, spec, typeOf }) {
  const messages = []
  for (const [name, path] of Object.entries(node.bind ?? {})) {
    const prop = spec.props[name]
    if (!prop) {
      messages.push(`${node.type} has no prop "${name}"`)
      continue
    }
    if (!prop.accepts) {
      messages.push(`${node.type}.${name} can't be bound`)
      continue
    }
    const type = typeOf(path)
    if (!type) messages.push(outOfScope(path))
    else if (type !== 'any' && !prop.accepts.includes(type))
      messages.push(`${node.type}.${name} can't take a${type === 'action' ? 'n' : ''} ${type} ("${path}")`)
  }
  return messages
}

/** `on`: a click, on a block that can be tapped, running an action in scope with an argument in scope. */
function eventIssues({ node, spec, typeOf }) {
  const messages = []
  for (const [event, binding] of Object.entries(node.on ?? {})) {
    if (event !== 'click') messages.push(`Widgets only handle "click", not "${event}"`)
    else if (!spec.clickable) messages.push(`${node.type} can't be tapped`)
    const { action, arg } = parseAction(binding)
    if (typeOf(action) !== 'action') messages.push(outOfScope(action, "isn't an action in scope"))
    if (arg && !typeOf(arg)) messages.push(outOfScope(arg))
  }
  return messages
}

/** Where a container's children go: each in a slot it has, of a type that slot accepts. These are the children's issues. */
function childSlotIssues({ node, spec }) {
  const issues = []
  const named = slotNames(spec)
  for (const child of node.children ?? []) {
    const at = (message) => issues.push({ nodeId: child.id, message })
    if (child.slot && !named.includes(child.slot)) at(`${node.type} has no slot "${child.slot}"${named.length ? ` (it has ${named.join(', ')})` : ''}`)
    else if (!slotAccepts(spec, child.slot, child.type)) at(`${node.type}'s ${slotOf(child)} slot doesn't take ${child.type}`)
  }
  return issues
}
