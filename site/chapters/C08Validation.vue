<script setup>
import { c08Card, c08Kit, c08Mistakes, c08Story } from '../demo/c08Kit.js'
import C08LiveIssues from './parts/C08LiveIssues.vue'
import Callout from '../components/Callout.vue'
import CheckYourself from '../components/CheckYourself.vue'
import CodeBlock from '../components/CodeBlock.vue'
import CompareReal from '../components/CompareReal.vue'
import FileTree from '../components/FileTree.vue'
import FinishLine from '../components/FinishLine.vue'
import SolutionPeek from '../components/SolutionPeek.vue'
import Step from '../components/Step.vue'
import YourTurn from '../components/YourTurn.vue'

const example = `validateDefinition(kit, card)
// [
//   { nodeId: 'title', message: '"story.headline" isn\\'t in scope' },
//   { nodeId: 'title', message: 'Text has no prop "colour"', severity: 'warning' },
// ]`

const validateStart = `/** The version of a widget definition this Curlytail reads. */
export const DEFINITION_VERSION = 2

/**
 * Every issue with a definition for a kit: \`{ message, nodeId?, variant?, severity? }\`. None means it draws as
 * written. An issue is an error unless its \`severity\` says \`warning\`. Nothing here throws: a widget's author gets
 * what's wrong back, as sentences, to show.
 */
export function validateDefinition(kit, definition) {
  const issues = []
  if (definition.version !== DEFINITION_VERSION)
    issues.push({ message: \`Unsupported widget version \${String(definition.version)}, expected \${DEFINITION_VERSION}\` })
  return issues
}

/** Whether any of \`issues\` is an error, not a warning: one that stops a widget being published or loaded. */
export const hasErrors = (issues) => issues.some((i) => i.severity !== 'warning')`

const tree = `/** Walking a definition's tree: every node under \`root\`, \`root\` first. */

export function walk(node, visit) {
  visit(node)
  node.children?.forEach((child) => walk(child, visit))
}

/** The node with that id under \`root\`, \`root\` included, or undefined. */
export function findNode(root, id) {
  if (root.id === id) return root
  for (const child of root.children ?? []) {
    const found = findNode(child, id)
    if (found) return found
  }
  return undefined
}

/** Every id under \`node\`, its own included. */
export function idsIn(node, ids = new Set()) {
  ids.add(node.id)
  node.children?.forEach((child) => idsIn(child, ids))
  return ids
}`

const scope = `import { unref } from 'vue'
import { ITEM_SOURCE, positionFields, REPEAT_SOURCE } from '../scope.js'

// …withoutNot, parsePath, readPath, readDataPath and parseAction, as before

/**
 * The innermost block above a node that repeats its children (a Repeat): \`null\` when there's none above it, undefined
 * when the node isn't there.
 */
function innermostRepeat(kit, node, id, above = null) {
  if (node.id === id) return above
  const repeat = kit.blocks[node.type]?.repeats ? node : above
  for (const child of node.children ?? []) {
    const found = innermostRepeat(kit, child, id, repeat)
    if (found !== undefined) return found
  }
  return undefined
}

/**
 * What a Repeat's \`item\` has: the fields its list's field declares (\`items: { type: 'list', item: { fields } }\`), else
 * \`item\` is open, anything under it reads.
 */
function itemValues(kit, repeat) {
  const { source, keys } = parsePath(repeat.bind?.items ?? '')
  const list = keys.length === 1 ? kit.sources[source]?.fields?.[keys[0]] : undefined
  const fields = list?.type === 'list' ? list.item?.fields : undefined
  if (!fields) return [{ path: ITEM_SOURCE, type: 'object', group: ITEM_SOURCE, open: true }]
  return [
    { path: ITEM_SOURCE, type: list.item.type ?? 'object', group: ITEM_SOURCE },
    ...Object.entries(fields).map(([name, field]) => ({ path: \`\${ITEM_SOURCE}.\${name}\`, type: field.type, group: ITEM_SOURCE })),
  ]
}`

const scopeOf = `/**
 * Every value a node can read, as \`{ path, type, group, description?, open? }\`, in the order an editor lists them: the
 * innermost Repeat's \`item.*\`, the kit's sources' fields, then \`repeat.*\`. \`open\` means anything under the path reads too.
 */
export function valuesInScope(kit, definition, nodeId) {
  const sources = []
  for (const [id, source] of Object.entries(kit.sources))
    for (const [name, field] of Object.entries(source.fields ?? {}))
      sources.push({ path: \`\${id}.\${name}\`, type: field.type, group: id, description: field.description })
  // Only the innermost Repeat's item is reachable: \`item\` shadows outer ones.
  const repeat = innermostRepeat(kit, definition.root, nodeId)
  if (!repeat) return sources
  const position = Object.entries(positionFields).map(([name, { type, description }]) => ({
    path: \`\${REPEAT_SOURCE}.\${name}\`,
    type,
    group: REPEAT_SOURCE,
    description,
  }))
  return [...itemValues(kit, repeat), ...sources, ...position]
}

/**
 * What a node can read, as \`typeOf(path)\`: a path's type there, \`any\` under an open one, or undefined when it's out of
 * scope. Its scope is found once, the first time it's asked.
 */
export function scopeOf(kit, definition, nodeId) {
  let values
  return (path) => {
    values ??= valuesInScope(kit, definition, nodeId)
    const bare = withoutNot(path)
    const found = values.find((value) => value.path === bare)
    if (found) return found.type
    return values.some((value) => value.open && bare.startsWith(\`\${value.path}.\`)) ? 'any' : undefined
  }
}`

const match = `/** What's wrong with a condition's \`op\` and \`value\`, in words to follow its path, or nothing. */
export function testIssue(op, value) {
  if (!CONDITION_OPS.includes(op)) return \`has an unknown test "\${String(op)}"\`
  if (takesList(op) && !Array.isArray(value)) return 'needs a list of values'
  if ((op === 'equals' || op === 'includes') && value === undefined) return 'needs a value'
  return undefined
}

/** Several tests, any or all of them: \`{ any: [...] }\` or \`{ all: [...] }\`. */
const groupOf = (test) => (test && typeof test === 'object' && !Array.isArray(test) ? (test.any ?? test.all) : undefined)

/** Each single test in a test (a path or a condition), through any \`any\` and \`all\`: what reads a path. */
export function singleTests(test) {
  if (!hasTest(test)) return []
  const group = groupOf(test)
  return Array.isArray(group) ? group.flatMap(singleTests) : [test]
}

/** What's wrong with a test's shape, in a sentence, or nothing: a list alone, or a group with nothing in it. */
export function testShapeIssue(test) {
  if (Array.isArray(test)) return 'Several tests are { "any": [...] } or { "all": [...] }, not a list alone'
  const group = groupOf(test)
  if (group === undefined) return undefined
  if (test.any && test.all) return 'A test is { "any": [...] } or { "all": [...] }, not both'
  if (!Array.isArray(group) || !group.length) return '"any" and "all" are lists of tests, with at least one'
  for (const one of group) {
    const issue = testShapeIssue(one)
    if (issue) return issue
  }
  return undefined
}`

const validateMatch = `/** What's wrong with a widget's \`match\`: a list of conditions, each on a path, with a test it knows. */
export function validateMatch(definition) {
  if (definition.match === undefined) return []
  if (!Array.isArray(definition.match)) return [{ message: '"match" must be a list of conditions' }]
  const issues = []
  definition.match.forEach((condition, i) => {
    const at = (message) => issues.push({ message: \`Condition \${i + 1} \${message}\` })
    if (typeof condition === 'string') return
    const shape = testShapeIssue(condition)
    if (shape) return issues.push({ message: \`Condition \${i + 1}: \${shape}\` })
    for (const one of singleTests(condition)) {
      if (typeof one === 'string') continue
      if (typeof one?.path !== 'string' || !withoutNot(one.path)) return at('needs a path')
      const issue = testIssue(one.op, one.value)
      if (issue) return at(issue)
    }
  })
  return issues
}`

const validateTree = `import { parseAction, scopeOf, withoutNot } from '../paths.js'
import { ifPath, singleTests, testIssue, testShapeIssue } from '../match.js'
import { slotAccepts, slotNames, slotOf } from '../slots.js'

/** What's wrong in a widget's tree, node by node: its blocks, props, bindings, actions, conditions and slots. */

/**
 * Every node's issues in a widget's tree, \`{ nodeId, message, severity? }\`. One check looks across the tree (a node id
 * used twice); the rest each look at one node, in the order a reader would fix them.
 */
export function validateTree(kit, definition) {
  const issues = []
  const seen = new Set()
  const visit = (node) => {
    const at = (message) => issues.push({ nodeId: node.id, message })
    if (seen.has(node.id)) at(\`Duplicate node id "\${node.id}"\`)
    seen.add(node.id)

    const spec = kit.blocks[node.type]
    if (!spec) return at(\`Unknown block "\${node.type}"\`)

    const scope = { node, spec, typeOf: scopeOf(kit, definition, node.id) }
    issues.push(...propIssues(scope))
    boundPropIssues(scope).forEach(at)
    eventIssues(scope).forEach(at)
    if (node.if) ifIssues(scope.typeOf, node.if, 'condition').forEach(at)
    if (node.children?.length && !spec.container) at(\`\${node.type} can't have children\`)
    issues.push(...childSlotIssues(scope))
    node.children?.forEach(visit)
  }
  visit(definition.root)
  return issues
}`

const propChecks = `/** Why a prop's value isn't one its spec takes, or nothing. */
function valueIssue(prop, value) {
  if (prop.type === 'enum') return prop.options.includes(value) ? undefined : \`is one of \${prop.options.join(', ')}\`
  return typeof value === prop.type ? undefined : \`is a \${prop.type}\`
}

/**
 * \`props\`: each a value of its prop's type. One the block hasn't got is only a warning: it draws as if it weren't there
 * (a prop the block has since dropped, say).
 */
function propIssues({ node, spec }) {
  const issues = []
  for (const [name, value] of Object.entries(node.props ?? {})) {
    const prop = spec.props[name]
    if (!prop) issues.push({ nodeId: node.id, message: \`\${node.type} has no prop "\${name}"\`, severity: 'warning' })
    else if (valueIssue(prop, value)) issues.push({ nodeId: node.id, message: \`\${node.type}.\${name} \${valueIssue(prop, value)}\` })
  }
  return issues
}`

const boundChecks = `/** \`bind\`: each a prop the block has and takes bound (its \`accepts\`), to a path in scope of a type it accepts. */
function boundPropIssues({ node, spec, typeOf }) {
  const messages = []
  for (const [name, path] of Object.entries(node.bind ?? {})) {
    const prop = spec.props[name]
    if (!prop) {
      messages.push(\`\${node.type} has no prop "\${name}"\`)
      continue
    }
    if (!prop.accepts) {
      messages.push(\`\${node.type}.\${name} can't be bound\`)
      continue
    }
    const type = typeOf(path)
    if (!type) messages.push(outOfScope(path))
    else if (type !== 'any' && !prop.accepts.includes(type))
      messages.push(\`\${node.type}.\${name} can't take a\${type === 'action' ? 'n' : ''} \${type} ("\${path}")\`)
  }
  return messages
}

/** \`on\`: a click, on a block that can be tapped, running an action in scope with an argument in scope. */
function eventIssues({ node, spec, typeOf }) {
  const messages = []
  for (const [event, binding] of Object.entries(node.on ?? {})) {
    if (event !== 'click') messages.push(\`Widgets only handle "click", not "\${event}"\`)
    else if (!spec.clickable) messages.push(\`\${node.type} can't be tapped\`)
    const { action, arg } = parseAction(binding)
    if (typeOf(action) !== 'action') messages.push(outOfScope(action, "isn't an action in scope"))
    if (arg && !typeOf(arg)) messages.push(outOfScope(arg))
  }
  return messages
}`

const textAccepts = `export const spec = {
  type: 'Text',
  props: {
    text: { type: 'string', default: '', accepts: ['string', 'number'] },
    variant: { type: 'enum', options: ['title', 'body', 'caption'], default: 'body' },
  },
}`

const ifChecks = `const outOfScope = (path, problem = "isn't in scope") => \`"\${path}" \${problem}\`

/**
 * What's wrong with an \`if\`: a node's condition, or a variant's rule (\`role\`), its shape and each test in it, read in
 * the node's scope (\`typeOf\`, \`scopeOf\`'s).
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
  if (typeof path !== 'string' || !withoutNot(path)) return [\`\${role === 'rule' ? 'Rule' : 'Condition'} needs a path\`]
  const type = typeOf(path)
  if (!type) return [prefix + outOfScope(path)]
  if (type === 'action') return [\`Can't use action "\${path}" as a \${role}\`]
  if (typeof test === 'string') return []
  const issue = testIssue(test.op, test.value)
  return issue ? [\`\${prefix}"\${path}" \${issue}\`] : []
}`

const slotChecks = `/** Where a container's children go: each in a slot it has, of a type that slot accepts. These are the children's issues. */
function childSlotIssues({ node, spec }) {
  const issues = []
  const named = slotNames(spec)
  for (const child of node.children ?? []) {
    const at = (message) => issues.push({ nodeId: child.id, message })
    if (child.slot && !named.includes(child.slot)) at(\`\${node.type} has no slot "\${child.slot}"\${named.length ? \` (it has \${named.join(', ')})\` : ''}\`)
    else if (!slotAccepts(spec, child.slot, child.type)) at(\`\${node.type}'s \${slotOf(child)} slot doesn't take \${child.type}\`)
  }
  return issues
}`

const variants = `import { findNode } from '../tree.js'
import { applyVariant, BASE_VARIANT, SIZES } from '../variants.js'
import { hasTest } from '../match.js'
import { scopeOf } from '../paths.js'
import { ifIssues, validateTree } from './tree.js'

/** What's wrong with each variant: its id, its rule, its overrides, and the tree it draws (only what's new to it). */
export function validateVariants(kit, definition, baseIssues) {
  const issues = []
  const ids = new Set()
  const known = new Set(baseIssues.map((i) => \`\${i.nodeId}|\${i.message}\`))

  for (const variant of definition.variants ?? []) {
    const at = (message, nodeId) => issues.push({ variant: variant.id, nodeId, message })
    if (variant.id === BASE_VARIANT || ids.has(variant.id)) at(\`Variant id "\${variant.id}" is reserved or already used\`)
    ids.add(variant.id)

    const rule = variant.when
    if (hasTest(rule?.if)) ifIssues(scopeOf(kit, definition, definition.root.id), rule.if, 'rule').forEach((message) => at(message))
    if (rule?.size != null && !Array.isArray(rule.size)) at('"when.size" is a list of sizes')
    else for (const size of rule?.size ?? []) if (!SIZES.some((s) => s.size === size)) at(\`Unknown size "\${size}"\`)

    for (const [nodeId, override] of Object.entries(variant.overrides ?? {})) {
      const node = findNode(definition.root, nodeId)
      if (!node) {
        at("Overrides a node that doesn't exist", nodeId)
        continue
      }
      for (const id of override.order ?? []) if (!node.children?.some((c) => c.id === id)) at(\`Orders "\${id}", which isn't a child\`, nodeId)
    }

    // Overrides can rebind anything, so check the tree this variant draws; report only what's new to it.
    for (const issue of validateTree(kit, applyVariant(definition, variant.id))) {
      if (!known.has(\`\${issue.nodeId}|\${issue.message}\`)) issues.push({ ...issue, variant: variant.id })
    }
  }
  return issues
}`

const validateFull = `import { validateMatch } from './match.js'
import { validateTree } from './validate/tree.js'
import { validateVariants } from './validate/variants.js'

/** The version of a widget definition this Curlytail reads. */
export const DEFINITION_VERSION = 2

/**
 * Every issue with a definition for a kit: \`{ message, nodeId?, variant?, severity? }\`. None means it draws as
 * written. An issue is an error unless its \`severity\` says \`warning\`. Nothing here throws: a widget's author gets
 * what's wrong back, as sentences, to show.
 */
export function validateDefinition(kit, definition) {
  const issues = []
  if (definition.version !== DEFINITION_VERSION)
    issues.push({ message: \`Unsupported widget version \${String(definition.version)}, expected \${DEFINITION_VERSION}\` })
  issues.push(...validateMatch(definition))
  issues.push(...validateTree(kit, definition))
  issues.push(...validateVariants(kit, definition, issues))
  return issues
}

/** Whether any of \`issues\` is an error, not a warning: one that stops a widget being published or loaded. */
export const hasErrors = (issues) => issues.some((i) => i.severity !== 'warning')`

const editing = `// What an editor uses beside what an app does (\`@curlytail/core/editing\`).
export { findNode, idsIn } from './definitions/tree.js'
export { validateDefinition, hasErrors } from './definitions/validate.js'
export { parseAction, parsePath, readPath, valuesInScope } from './definitions/paths.js'
export { CONDITION_OPS, hasTest, matchDefinition, singleTests, takesList } from './definitions/match.js'
export { SIZES, widthToSize } from './definitions/variants.js'
export { slotAccepts, slotNames } from './definitions/slots.js'`

const files = [
  { path: 'packages/core/src/definitions/validate.js', change: 'new', note: 'validateDefinition, hasErrors' },
  { path: 'packages/core/src/definitions/tree.js', change: 'new', note: 'walk, findNode, idsIn' },
  { path: 'packages/core/src/definitions/paths.js', change: 'edit', note: 'valuesInScope, scopeOf' },
  { path: 'packages/core/src/definitions/match.js', change: 'edit', note: 'testIssue, singleTests, validateMatch' },
  { path: 'packages/core/src/definitions/validate/tree.js', change: 'new', note: 'validateTree' },
  { path: 'packages/core/src/definitions/validate/variants.js', change: 'new', note: 'validateVariants' },
  { path: 'packages/core/src/blocks/builtin/Text.vue', change: 'edit', note: 'text accepts a binding' },
  { path: 'packages/core/src/editing.js', change: 'edit' },
]

const tasks = [
  { id: 'validation-start', text: 'Write <code>definitions/validate.js</code> with the version check and <code>hasErrors</code>, and <code>definitions/tree.js</code>: <code>walk</code>, <code>findNode</code>, <code>idsIn</code>.' },
  { id: 'validation-scope', text: 'Add <code>valuesInScope</code> and <code>scopeOf</code> to <code>definitions/paths.js</code>: the kit’s fields, and inside a Repeat its <code>item.*</code> and <code>repeat.*</code>.', hint: 'Walk down from the root carrying the innermost repeating block you’ve passed; when you reach the node, that’s the one whose item it reads.' },
  { id: 'validation-match', text: 'Add <code>testIssue</code>, <code>singleTests</code>, <code>testShapeIssue</code> and <code>validateMatch</code> to <code>definitions/match.js</code>.' },
  { id: 'validation-tree', text: 'Make <code>definitions/validate/</code>, and write <code>validate/tree.js</code>: ids, blocks, props (a missing one a warning), bindings, clicks, <code>if</code>s, children and slots. Give Text’s <code>text</code> its <code>accepts</code>.' },
  { id: 'validation-variants', text: 'Write <code>validate/variants.js</code>, reporting only what’s new to each variant.' },
  { id: 'validation-finish', text: 'Call all three from <code>validateDefinition</code>, export what an editor needs from <code>editing.js</code>, and run <code>npm run check 8</code>.' },
]

const compare = [
  {
    path: 'definitions/validate.js',
    adds: [
      'The definition is read as an app reads it first (<code>readDefinition</code>), so an older version is brought up and checked, not refused (chapter 11).',
      'Checks for components, a widget’s <code>state</code> and its <code>fetch</code>, and features this Curlytail doesn’t know.',
      'Warnings beside the errors: tokens nobody declares, colours pinned against dark mode (chapter 9), accessibility, misspelt open paths and retired blocks.',
    ],
  },
  {
    path: 'definitions/validate/tree.js',
    adds: [
      'Styles bound to data (<code>bind.style</code>), each a real CSS property or variable.',
      'Components: one using itself, even through others, is refused, as is a Slot outside a component or named twice.',
      'A slot’s <code>max</code>, and a refusal that names what the slot does take.',
    ],
  },
  {
    path: 'definitions/validate/warnings.js',
    adds: [
      '<code>tokenWarnings</code>: a <code>var(--w-…)</code> no token declares (chapter 9). <code>schemeWarnings</code>: a widget setting a colour that dark mode should change.',
      '<code>openPathWarnings</code>: an open source takes any path, so a misspelt one would quietly read nothing.',
    ],
  },
  {
    path: 'definitions/paths.js',
    adds: [
      '<code>valuesInScope</code> also lists a component’s <code>props.*</code>, a widget’s <code>state.*</code> and <code>fetch.*</code>.',
      'A kit’s own repeating block declares its <code>item</code>, and a list under an open field has open items.',
    ],
  },
  { path: 'definitions/tree.js', adds: ['<code>pathTo</code>, <code>parentOf</code> and <code>clone</code>: what an editor needs to change a tree (chapter 12).'] },
]

const questions = [
  {
    q: 'Chapter 3’s <code>createKit</code> throws. Why does <code>validateDefinition</code> return its problems instead?',
    a: 'A kit is written by a programmer, who should find out at once, in their own code. A widget is written by an editor, a hand-edited file or an AI, and its author needs every problem at once, each at its node, to fix them. A throw would stop at the first, and take the app down with it.',
  },
  {
    q: 'Why is a prop the block hasn’t got only a warning, when a prop of the wrong type is an error?',
    a: 'A prop the block doesn’t have is never passed on: the widget draws exactly as if it weren’t there, which is what happens when a block drops a prop. A wrong type would reach the component and draw something wrong, so it stops a publish.',
  },
  {
    q: 'Why does <code>&lt;Widget&gt;</code> still draw a widget that has errors?',
    a: 'Checking belongs at the gates: the editor, before it publishes, and the loader, before it loads (chapter 10). The renderer is forgiving on purpose (an unknown block draws nothing, a missing value is null), so an app that already has a widget never goes blank over one mistake.',
  },
  {
    q: 'Why does <code>scopeOf</code> answer a type, not just “in scope” or not?',
    a: 'Because the same answer serves every check: a binding’s type must be one its prop accepts, a click must name an action, and an <code>if</code> must not test an action. <code>undefined</code> means out of scope, and <code>any</code> means under an open value, where anything reads.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      Widgets are written by people and tools that make mistakes: an editor with a typo in a path, a file edited by hand, an
      AI that invents a block. Drawn as they are, those widgets just show less, with nobody told why. And a widget with
      <code>story.headline</code> in it might be published to every reader before anyone notices.
    </p>
  </Callout>

  <p>
    So Curlytail <strong>validates</strong> a widget against a kit, and answers with a list of <strong>issues</strong>:
    each a sentence, at the node (and variant) it’s about. An issue is an error, or only a <strong>warning</strong> when
    the widget would still draw as written. Nothing here throws: the answer is a list to show, empty when all’s well.
  </p>
  <CodeBlock :code="example" file="what validation answers" />

  <h2>Build it</h2>

  <Step :n="1" title="The answer’s shape">
    <p>
      <code>validateDefinition(kit, definition)</code> answers <code>{ message, nodeId?, variant?, severity? }</code>
      for each issue. Start with the one check on the whole widget, its version, and <code>hasErrors</code>, which says
      whether any issue is an error:
    </p>
    <CodeBlock :code="validateStart" file="packages/core/src/definitions/validate.js" />
    <Callout kind="why">
      <p>
        In chapter 3 a kit with a mistake throws. That’s right for a kit: a programmer made it, and should hear at once, in
        their own code. A widget is made by an editor, a file or an AI, and its author needs <em>every</em> problem, each at
        its node, to fix them; a throw would stop at the first and take the app down. So a programmer’s mistake throws, and
        anything a user or a file gets wrong is returned.
      </p>
    </Callout>
  </Step>

  <Step :n="2" title="Walking the tree">
    <p>
      Validation, variants and later an editor all walk the tree. Three small helpers do it in one place:
      <code>walk</code> visits every node, <code>findNode</code> finds one by id, and <code>idsIn</code> collects every
      id under a node:
    </p>
    <CodeBlock :code="tree" file="packages/core/src/definitions/tree.js" />
  </Step>

  <Step :n="3" title="What a node can read">
    <p>
      A binding is right only if its path is <strong>in scope</strong> where the node is. Outside a Repeat that’s the
      kit’s sources’ fields. Inside one, it’s also the innermost Repeat’s <code>item</code> and <code>repeat</code>. The
      item’s fields come from the list’s own field, <code>{ type: 'list', item: { fields } }</code>, when the source
      declares them; otherwise <code>item</code> is <strong>open</strong>, and anything under it reads:
    </p>
    <CodeBlock :code="scope" file="packages/core/src/definitions/paths.js (an import, and added at the end)" :added="[2]" />
    <p>
      <code>valuesInScope</code> lists them, typed, in the order an editor offers them. <code>scopeOf</code> turns that
      into one question a check can ask, <code>typeOf(path)</code>:
    </p>
    <CodeBlock :code="scopeOf" file="packages/core/src/definitions/paths.js (added at the end)" />
    <p>
      <code>innermostRepeat</code> answers <code>null</code> for a node with no Repeat above it and
      <code>undefined</code> for one that isn’t in the tree, so the search can tell “found, with none” from “not here”.
    </p>
  </Step>

  <Step :n="4" title="Checking a test’s shape">
    <p>
      An <code>if</code>, a variant’s rule and a widget’s <code>match</code> are all tests (chapter 5). Their checks live
      beside <code>ifHolds</code> in <code>match.js</code>: whether a test has a known <code>op</code> and the value it
      needs, whether a group is shaped right, and each single test inside any <code>any</code> and <code>all</code>:
    </p>
    <CodeBlock :code="match" file="packages/core/src/definitions/match.js (added at the end)" />
    <p>
      A widget’s <code>match</code> reads the item’s raw data, not the kit’s sources, so its paths can’t be checked
      against a scope. Its shape can:
    </p>
    <CodeBlock :code="validateMatch" file="packages/core/src/definitions/match.js (added at the end)" />
  </Step>

  <Step :n="5" title="Every node, in the order you’d fix it">
    <p>
      <code>validateTree</code> visits each node once. An id seen twice is the one check across the tree; the rest look
      at one node. An unknown block stops there: with no spec, nothing else about the node can be checked.
    </p>
    <CodeBlock :code="validateTree" file="packages/core/src/definitions/validate/tree.js" />
    <p>A node’s <code>props</code> are checked against its block’s spec:</p>
    <CodeBlock :code="propChecks" file="packages/core/src/definitions/validate/tree.js" />
    <Callout kind="why">
      <p>
        A prop the block hasn’t got is a <strong>warning</strong>: it’s never passed on, so the widget draws exactly as if
        it weren’t there (a block that has since dropped a prop, say). A value of the wrong type would reach the component
        and draw wrong, so it’s an <strong>error</strong>. The rule is the same everywhere: an error is something that
        stops it drawing as written.
      </p>
    </Callout>
  </Step>

  <Step :n="6" title="Bindings, clicks and conditions, in scope">
    <p>
      Each binding must name a prop the block has, one that says what it <code>accepts</code>, and a path in scope of a
      type it accepts. A click must be on a block that can be tapped, and name an action:
    </p>
    <CodeBlock :code="boundChecks" file="packages/core/src/definitions/validate/tree.js" />
    <p>
      A prop with no <code>accepts</code> can’t be bound at all: <code>Text.variant</code> is a design choice, not data.
      Text’s <code>text</code> has always been bound, so it now says so:
    </p>
    <CodeBlock :code="textAccepts" file="packages/core/src/blocks/builtin/Text.vue (spec)" :added="[4]" />
    <p>
      An <code>if</code> is checked for its shape first, then each test in it, in the node’s scope.
      <code>ifIssues</code> is exported, because a variant’s rule is checked the same way:
    </p>
    <CodeBlock :code="ifChecks" file="packages/core/src/definitions/validate/tree.js" />
  </Step>

  <Step :n="7" title="Children in their slots">
    <p>
      A child naming a slot its container hasn’t got, or a slot that doesn’t take its type, is the
      <em>child’s</em> issue, so an editor marks the node that has to move:
    </p>
    <CodeBlock :code="slotChecks" file="packages/core/src/definitions/validate/tree.js" />
  </Step>

  <Step :n="8" title="Each variant">
    <p>
      A variant has its own id, rule and overrides to check. And since overrides can rebind anything, the tree it
      draws, <code>applyVariant</code>’s, is checked too:
    </p>
    <CodeBlock :code="variants" file="packages/core/src/definitions/validate/variants.js" />
    <Callout kind="why">
      <p>
        Only issues new to a variant are reported. Without <code>known</code>, every mistake in the base would come back
        once more for each variant, and five variants would turn one typo into six.
      </p>
    </Callout>
  </Step>

  <Step :n="9" title="All together">
    <p><code>validateDefinition</code> runs the three, the variants last, given the base’s issues so they can leave those out:</p>
    <CodeBlock :code="validateFull" file="packages/core/src/definitions/validate.js" :added="[1, 2, 3, 17, 18, 19]" />
    <p>An editor checks widgets and lists what each node can read; an app never needs to, so these go in <code>editing.js</code>:</p>
    <CodeBlock :code="editing" file="packages/core/src/editing.js" :added="[2, 3, 4, 5]" />
    <Callout kind="why">
      <p>
        <code>&lt;Widget&gt;</code> doesn’t validate. Checking belongs at the gates: the editor, before it publishes, and
        the loader, before it loads (chapter 10). The renderer stays forgiving on purpose (an unknown block draws nothing,
        a missing value is <code>null</code>), so an app that already has a widget never goes blank over one mistake,
        and never pays to check the same widget on every draw.
      </p>
    </Callout>
  </Step>

  <C08LiveIssues :kit="c08Kit" :definition="c08Card" :data="c08Story" :mistakes="c08Mistakes" />

  <Callout kind="tip" title="Lighter than the real thing">
    <p>
      The prototype’s validation checks more. It reads a widget as an app would first, bringing an older version up rather than
      refusing it (chapter 11), and checks components, a widget’s <code>state</code> and <code>fetch</code>, bound styles
      and a slot’s <code>max</code>. It also warns about tokens nobody declares, colours pinned against dark mode,
      accessibility, misspelt open paths and retired blocks. The shape is the same: issues returned, never thrown.
    </p>
  </Callout>

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="8" />
  <SolutionPeek
    :milestone="8"
    :files="[
      'packages/core/src/definitions/validate.js',
      'packages/core/src/definitions/tree.js',
      'packages/core/src/definitions/paths.js',
      'packages/core/src/definitions/match.js',
      'packages/core/src/definitions/validate/tree.js',
      'packages/core/src/definitions/validate/variants.js',
      'packages/core/src/blocks/builtin/Text.vue',
      'packages/core/src/editing.js',
    ]"
  />
  <CompareReal :files="compare" />
  <CheckYourself :questions="questions" />
</template>
