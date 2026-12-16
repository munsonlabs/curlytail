import { walk } from '../definitions/tree'
import type { BlockSpec, ComponentPropType, Definition, FieldType, PropSpec, SlotRule, TreeNode } from '../types'

export const SLOT_TYPE = 'Slot'

// A component inside itself would never end, nor would a long enough chain of them.
export const MAX_COMPONENT_DEPTH = 4

export const isComponent = (definition: Definition | undefined): boolean => definition?.kind === 'component'

// What a use can bind each type of prop to; an action passes one in, for a node inside to run.
export const PROP_ACCEPTS: Record<ComponentPropType, readonly FieldType[]> = {
  string: ['string', 'number'],
  number: ['number'],
  boolean: ['boolean'],
  enum: ['string'],
  object: ['object'],
  list: ['list'],
  action: ['action'],
}

export function propSpecs(component: Definition): Record<string, PropSpec> {
  const specs: Record<string, PropSpec> = {}
  for (const [name, declared] of Object.entries(component.props ?? {})) {
    const accepts = PROP_ACCEPTS[declared?.type]
    if (!accepts) continue
    specs[name] = { type: declared.type, default: declared.default ?? null, accepts, ...(declared.options && { options: declared.options }) }
  }
  return specs
}

export const slotName = (node: TreeNode): string => (typeof node.props?.name === 'string' ? node.props.name.trim() : '')

export const SLOT_SPEC: BlockSpec = {
  type: SLOT_TYPE,
  props: { name: { type: 'string', default: '' } },
}

function slotsOf(component: Definition): Record<string, SlotRule> | undefined {
  let slots: Record<string, SlotRule> | undefined
  walk(component.root, (node) => {
    if (node.type !== SLOT_TYPE) return
    slots ??= {}
    const name = slotName(node)
    if (name) slots[name] = {}
  })
  return slots
}

export function componentSpec(component: Definition): BlockSpec {
  const slots = slotsOf(component)
  return { type: component.id, container: !!slots, clickable: true, props: propSpecs(component), ...(slots && { slots }) }
}

// What's there first: a component never takes a block's name, and of two with one id, the first is the one.
export function blocksWithComponents<B>(blocks: Record<string, B>, components: readonly Definition[], toBlock: (component: Definition) => B) {
  const all: Record<string, B> = Object.assign(Object.create(null), blocks)
  for (const component of components) if (!(component.id in all)) all[component.id] = toBlock(component)
  return all
}
