import { CONDITION_OPS } from '@curlytail/core/editing'
import type { ComponentProp, Definition, Kit } from '@curlytail/core'
import { type DescribedBlock, describeKit } from '@curlytail/sdk/checks'
import { NODE_FIELDS, WIDGET_FIELDS } from './edits'

// JSON Schemas for a model's structured output, made from the kit: a list of edits (`createEditSchema`), or a list of
// whole widgets (`createWidgetsSchema`). Only the kit's blocks, props and paths are in them.

type Schema = Record<string, unknown>

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const ID = { type: 'string', pattern: '^[a-z0-9]+(-[a-z0-9]+)*$' }
const INDEX = { type: 'integer', minimum: 0 }
const STRINGS = { type: 'object', additionalProperties: { type: 'string' } }
// Each written once, so a type the format adds is a type error here until it's in.
const PROP_TYPES = Object.keys({ string: 1, number: 1, boolean: 1, enum: 1, object: 1, list: 1, action: 1 } satisfies Record<
  ComponentProp['type'],
  1
>)
// Props only ever bound, so never given a fixed value.
const BOUND_ONLY: string[] = ['object', 'list', 'action']
// What `bindStyle` may name: a CSS property or a variable.
const STYLE_NAME = '^(--[\\w-]+|-?[a-z][a-z-]*)$'
// `match` reads the raw data, before any source runs, so its paths are the data's own.
const DATA_PATH = '[\\w$-]+(\\.[\\w$-]+)*'

const valuePathRef = { $ref: '#/$defs/valuePath' }

function propValueSchema({ type, options }: DescribedBlock['props'][string]): Schema {
  if (type === 'enum') return { enum: options }
  if (type === 'number' || type === 'boolean') return { type }
  return { type: 'string' }
}

// A condition on a path matching `pattern`: `{ path, op, value }`, a `!` before the path negating it.
const conditionTest = (pattern: string) => ({
  type: 'object',
  properties: { path: { type: 'string', pattern: `^!?${pattern}$` }, op: { enum: CONDITION_OPS }, value: {} },
  required: ['path'],
  additionalProperties: false,
})

const fixedProps = (block: DescribedBlock) => ({
  type: 'object',
  properties: Object.fromEntries(
    Object.entries(block.props)
      .filter(([, prop]) => !BOUND_ONLY.includes(prop.type))
      .map(([name, prop]) => [name, propValueSchema(prop)]),
  ),
  additionalProperties: false,
})

const boundProps = (block: DescribedBlock) => ({
  type: 'object',
  properties: Object.fromEntries(
    Object.entries(block.props)
      .filter(([, prop]) => prop.accepts?.length)
      .map(([name]) => [name, valuePathRef]),
  ),
  additionalProperties: false,
})

const BOUND_STYLE = { type: 'object', propertyNames: { pattern: STYLE_NAME }, additionalProperties: valuePathRef }

// A node of one of the kit's blocks: only that block's props, a click when it can be tapped, children when it holds any.
const nodeSchema = (block: DescribedBlock) => ({
  type: 'object',
  properties: {
    id: ID,
    type: { const: block.type },
    props: fixedProps(block),
    bind: boundProps(block),
    ...(block.clickable && { on: { type: 'object', properties: { click: { $ref: '#/$defs/action' } }, additionalProperties: false } }),
    if: { $ref: '#/$defs/condition' },
    style: STRINGS,
    bindStyle: BOUND_STYLE,
    styleWhen: {
      type: 'array',
      items: {
        type: 'object',
        properties: { if: { $ref: '#/$defs/condition' }, style: STRINGS },
        required: ['if', 'style'],
        additionalProperties: false,
      },
    },
    hover: STRINGS,
    pressed: STRINGS,
    focus: STRINGS,
    slot: { type: 'string', description: "Which of its container's named slots it goes in; none for the default." },
    ...(block.container && { children: { type: 'array', items: { $ref: '#/$defs/node' } } }),
  },
  required: ['id', 'type'],
  additionalProperties: false,
})

const VARIANT = {
  type: 'object',
  properties: { id: ID, group: { type: 'string' }, when: { type: 'object' }, vars: STRINGS, overrides: { type: 'object' } },
  required: ['id'],
  additionalProperties: false,
}

// What a component's use can be given: declared by type, with a default or options.
const PROP_DECLARATION = {
  type: 'object',
  properties: { type: { enum: PROP_TYPES }, default: {}, options: { type: 'array', items: { type: 'string' } }, description: { type: 'string' } },
  required: ['type'],
  additionalProperties: false,
}

// A whole widget, or a component.
const DEFINITION = {
  type: 'object',
  properties: {
    version: { type: 'integer' },
    kind: { const: 'component', description: 'Only for a component: a reusable piece widgets use as a block, given props.' },
    id: { type: 'string', pattern: '^[a-z0-9][a-z0-9-]*$' },
    name: { type: 'string' },
    match: { type: 'array', items: conditionTest(DATA_PATH) },
    vars: STRINGS,
    state: { type: 'object', additionalProperties: { anyOf: [{ type: 'boolean' }, { type: 'number' }, { type: 'string' }] } },
    props: {
      type: 'object',
      additionalProperties: PROP_DECLARATION,
      description: "Only for a component: what its uses give it, read inside as 'props.<name>'.",
    },
    root: { $ref: '#/$defs/node' },
    variants: { type: 'array', items: VARIANT },
  },
  required: ['id', 'name', 'root'],
  additionalProperties: false,
}

const edit = (op: string, properties: Schema, required: string[] = []) => ({
  type: 'object',
  properties: { op: { const: op }, ...properties },
  required: ['op', ...required],
  additionalProperties: false,
})

// A `set` of a path under one of `fields`, on whatever `target` names (a node, a variant, or neither: the widget).
const setEdit = (target: Schema, fields: readonly string[]) =>
  edit('set', { ...target, path: { type: 'string', pattern: `^(${fields.join('|')})(\\.[\\w-]+)*$` }, value: {} }, [...Object.keys(target), 'path'])

const named = { type: 'string' }

const EDITS = [
  setEdit({ node: named }, NODE_FIELDS),
  setEdit({ variant: named }, ['group', 'when', 'vars', 'overrides']),
  setEdit({}, WIDGET_FIELDS),
  edit('add', { parent: named, index: INDEX, node: { $ref: '#/$defs/node' } }, ['parent', 'node']),
  edit('remove', { node: named }, ['node']),
  edit('move', { node: named, parent: named, index: INDEX }, ['node', 'parent']),
  edit('add-variant', { variant: VARIANT }, ['variant']),
  edit('remove-variant', { variant: named }, ['variant']),
  edit('replace', { definition: DEFINITION }, ['definition']),
]

// A value path the kit can read: one of its sources or a reserved root, then keys. `props` is in scope in a component.
function valuePathPattern(sources: readonly { id: string }[]) {
  const roots = [...sources.map((source) => source.id), 'item', 'repeat', 'state', 'props'].map(escapeRegExp).join('|')
  return `(${roots})(\\.[\\w$-]+)*`
}

// The edits to a widget, with only the kit's blocks, props and paths: for a model's structured output. Nodes nest, so
// its `$defs` belong at the root of whatever holds it.
export function createEditSchema(kit: Kit, components: readonly Definition[] = []) {
  const { blocks, sources, components: used = [] } = describeKit(kit, { components })
  const path = valuePathPattern(sources)
  const valuePath = { type: 'string', pattern: `^${path}$` }
  return {
    type: 'array',
    items: { anyOf: EDITS },
    $defs: {
      node: { anyOf: [...blocks, ...used].map(nodeSchema) },
      valuePath,
      action: {
        anyOf: [valuePath, { type: 'object', properties: { action: valuePath, arg: valuePath }, required: ['action'], additionalProperties: false }],
      },
      // A test: a path, a condition on one, or several, any or all of them.
      condition: {
        anyOf: [
          { type: 'string', pattern: `^!?${path}$` },
          conditionTest(path),
          ...['any', 'all'].map((group) => ({
            type: 'object',
            properties: { [group]: { type: 'array', minItems: 1, items: { $ref: '#/$defs/condition' } } },
            required: [group],
            additionalProperties: false,
          })),
        ],
      },
    },
  }
}

// A use of a component made in the same answer, so the schema can't know its props: the kit's checks hold it to them.
const COMPONENT_USE = {
  type: 'object',
  properties: {
    id: ID,
    type: { ...ID, description: "A component's id: one in the library, or in this answer before the widget using it." },
    props: { type: 'object' },
    bind: { type: 'object', additionalProperties: valuePathRef },
    if: { $ref: '#/$defs/condition' },
    style: STRINGS,
    slot: { type: 'string' },
    children: { type: 'array', items: { $ref: '#/$defs/node' } },
  },
  required: ['id', 'type'],
  additionalProperties: false,
}

// A list of whole widgets, for a model building several at once; a piece may be a use of a component, so what widgets
// share can be made once in the answer.
export function createWidgetsSchema(kit: Kit, components: readonly Definition[] = []) {
  const { $defs } = createEditSchema(kit, components)
  return { type: 'array', items: DEFINITION, $defs: { ...$defs, node: { anyOf: [...$defs.node.anyOf, COMPONENT_USE] } } }
}
