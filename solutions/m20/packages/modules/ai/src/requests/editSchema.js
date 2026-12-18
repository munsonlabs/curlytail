import { describeKit } from '@curlytail/sdk/checks'

const ID = { type: 'string', pattern: '^[a-z0-9]+(-[a-z0-9]+)*$' }
// Props only ever bound, so never given a fixed value.
const BOUND_ONLY = ['object', 'list', 'action']
const RESERVED_ROOTS = ['item', 'repeat', 'state']

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function propValueSchema({ type, options }) {
  if (type === 'enum') return { enum: options }
  if (type === 'number' || type === 'boolean') return { type }
  return { type: 'string' }
}

const fixedProps = (block) => ({
  type: 'object',
  properties: Object.fromEntries(
    Object.entries(block.props)
      .filter(([, prop]) => !BOUND_ONLY.includes(prop.type))
      .map(([name, prop]) => [name, propValueSchema(prop)]),
  ),
  additionalProperties: false,
})

const boundProps = (block) => ({
  type: 'object',
  properties: Object.fromEntries(
    Object.entries(block.props)
      .filter(([, prop]) => prop.accepts?.length)
      .map(([name]) => [name, { $ref: '#/$defs/valuePath' }]),
  ),
  additionalProperties: false,
})

// A node of one of the kit's blocks: only that block's props, and children when it holds any.
const nodeSchema = (block) => ({
  type: 'object',
  properties: {
    id: ID,
    type: { const: block.type },
    props: fixedProps(block),
    bind: boundProps(block),
    ...(block.container && { children: { type: 'array', items: { $ref: '#/$defs/node' } } }),
  },
  required: ['id', 'type'],
  additionalProperties: false,
})

const DEFINITION = {
  type: 'object',
  properties: {
    version: { type: 'integer' },
    id: ID,
    name: { type: 'string' },
    match: { type: 'array', items: { type: 'object' } },
    root: { $ref: '#/$defs/node' },
  },
  required: ['id', 'name', 'root'],
  additionalProperties: false,
}

/**
 * A JSON Schema for a model's answer, a list of whole widgets, made from the kit: a node is one of its blocks with only
 * that block's props, bound only to a path one of its sources (or `item`, `repeat`, `state`) gives.
 */
export function createWidgetsSchema(kit) {
  const { blocks, sources } = describeKit(kit)
  const roots = [...sources.map((source) => source.id), ...RESERVED_ROOTS].map(escapeRegExp).join('|')
  return {
    type: 'array',
    items: DEFINITION,
    $defs: {
      node: { anyOf: blocks.map(nodeSchema) },
      valuePath: { type: 'string', pattern: `^(${roots})(\\.[\\w$-]+)*$` },
    },
  }
}
