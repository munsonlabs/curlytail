import { isRecord } from '../definitions/isRecord'
import { NAME_PATTERN, NAME_RULE } from '../definitions/names'
import type { Block } from '../types'

const BLOCK_KEYS = [
  'type',
  'label',
  'description',
  'icon',
  'group',
  'component',
  'container',
  'clickable',
  'control',
  'repeats',
  'slots',
  'props',
  'events',
  'handle',
  'tokens',
  'retired',
  'inspector',
]

const PROP_TYPES = ['string', 'number', 'boolean', 'enum']

// As the block's component emits it, so `vote` reaches `on.vote`.
const EVENT_NAME = /^[a-z][a-zA-Z0-9]*$/

type Loose = Record<string, unknown>

const quoted = (names: readonly string[]): string => names.map((name) => `"${name}"`).join(', ')

function propProblem(name: string, prop: unknown): string | undefined {
  if (!NAME_PATTERN.test(name)) return `has a prop "${name}": each is ${NAME_RULE}`
  if (!isRecord(prop) || !PROP_TYPES.includes(prop.type as string)) return `has a prop "${name}" with no type: one of ${PROP_TYPES.join(', ')}`
  if (prop.type === 'enum' && !(Array.isArray(prop.options) && prop.options.length)) return `has an enum prop "${name}" with no options`
  return undefined
}

function propsProblem(props: unknown): string | undefined {
  if (!isRecord(props)) return 'needs props: { <name>: { type, default } }, or {} for none'
  for (const [name, prop] of Object.entries(props)) {
    const problem = propProblem(name, prop)
    if (problem) return problem
  }
  return undefined
}

function slotProblem(name: string, rule: unknown): string | undefined {
  if (!name) return `has a slot without a name: each is ${NAME_RULE}`
  if (!NAME_PATTERN.test(name)) return `has a slot "${name}": each is ${NAME_RULE}`
  if (!isRecord(rule)) return `has a slot "${name}" that isn't { accepts?, max? }`
  if (rule.accepts !== undefined && !(Array.isArray(rule.accepts) && rule.accepts.every((type) => typeof type === 'string')))
    return `has a slot "${name}" whose accepts isn't a list of block types`
  if (rule.max !== undefined && !(Number.isInteger(rule.max) && (rule.max as number) >= 0))
    return `has a slot "${name}" whose max isn't a whole number`
  return undefined
}

function slotsProblem(slots: unknown): string | undefined {
  if (slots === undefined) return undefined
  if (!isRecord(slots)) return 'has slots by name: { header: {}, footer: { accepts, max } }'
  for (const [name, rule] of Object.entries(slots)) {
    const problem = slotProblem(name, rule)
    if (problem) return problem
  }
  return undefined
}

function eventsProblem(events: unknown): string | undefined {
  if (events === undefined) return undefined
  if (!isRecord(events)) return 'has events by name: { vote: { description } }'
  for (const [name, event] of Object.entries(events)) {
    if (name === 'click') return 'has "click" among its events: a block that can be tapped says it’s clickable'
    if (!EVENT_NAME.test(name)) return `has an event "${name}": each is named as its component emits it, from a lowercase letter`
    if (!isRecord(event)) return `has an event "${name}" that isn't { description? }`
  }
  return undefined
}

function specProblem(block: Loose): string | undefined {
  const unknown = Object.keys(block).filter((key) => !BLOCK_KEYS.includes(key))
  if (unknown.length) return `has ${quoted(unknown)}, which a block hasn't (it has ${BLOCK_KEYS.join(', ')})`
  if (!block.component) return 'needs a component'
  const words = (['label', 'description', 'icon', 'group'] as const).find((key) => block[key] !== undefined && typeof block[key] !== 'string')
  if (words) return `has a ${words} that isn't words: what an editor shows it by`
  if (block.container !== undefined && typeof block.container !== 'boolean') return 'says whether it holds children with container: true or false'
  if (block.handle !== undefined && typeof block.handle !== 'boolean') return 'asks for the widget’s handle with handle: true or false'
  if (block.tokens !== undefined && !Array.isArray(block.tokens)) return 'has its tokens as a list: [{ name, default }]'
  if (block.retired !== undefined && typeof block.retired !== 'boolean' && !(typeof block.retired === 'string' && NAME_PATTERN.test(block.retired)))
    return 'says it’s retired with true, or the type of the block that replaces it'
  return propsProblem(block.props) ?? slotsProblem(block.slots) ?? eventsProblem(block.events)
}

export function blockProblem(block: unknown): string | undefined {
  const type = (block as Loose | undefined)?.type
  if (typeof type !== 'string' || !NAME_PATTERN.test(type)) return `a block needs a type, ${NAME_RULE}: what a node names it by`
  const problem = specProblem(block as Loose)
  return problem && `block "${type}" ${problem}`
}

export function checkedBlock(block: Block): Block {
  const problem = blockProblem(block)
  if (problem) throw new Error(`[curlytail] ${problem}`)
  return block
}
