import { kitTokens } from '@curlytail/core/editing'
import type { Block, ComponentProp, Definition, FieldSpec, Kit, PropSpec } from '@curlytail/core'

export interface DescribedProp {
  type: string
  default: unknown
  options?: readonly string[]
  accepts?: readonly string[]
  format?: PropSpec['format']
  description?: string
}

export interface DescribedBlock {
  type: string
  label?: string
  group?: string
  container?: true
  clickable?: true
  slots?: Record<string, unknown>
  retired?: string
  events?: Record<string, string>
  props: Record<string, DescribedProp>
}

export interface DescribedField {
  type: string
  description?: string
  item?: FieldSpec
  open?: true
}

export interface DescribedSource {
  id: string
  label?: string
  open?: true
  fields: Record<string, DescribedField>
}

export interface DescribedToken {
  name: string
  default: string
  kit?: true
  description?: string
}

export interface DescribedKit {
  id?: string
  blocks: DescribedBlock[]
  sources: DescribedSource[]
  themes: string[]
  tokens: DescribedToken[]
  icons?: { set: string; own?: string[] }
  components?: DescribedBlock[]
}

// Keys in a fixed order, so a prompt that starts with a kit keeps matching what a model's cache holds.
const sortedEntries = <Value>(object: Record<string, Value>): [string, Value][] => Object.entries(object).sort(([a], [b]) => (a < b ? -1 : 1))

const describeProp = ({ type, default: value, options, accepts, format, description }: PropSpec & { description?: string }): DescribedProp => ({
  type,
  ...(description && { description }),
  default: value,
  ...(options && { options }),
  ...(accepts && { accepts }),
  ...(format && { format }),
})

const describeBlock = ([type, block]: [string, Block]): DescribedBlock => ({
  type,
  ...(block.label && { label: block.label }),
  ...(block.group && { group: block.group }),
  ...(block.container && { container: true }),
  ...(block.slots && Object.keys(block.slots).length && { slots: block.slots }),
  ...(block.clickable && { clickable: true }),
  ...(block.retired && { retired: typeof block.retired === 'string' ? `Don't use it: use ${block.retired}` : "Don't use it" }),
  ...(block.events && { events: Object.fromEntries(Object.entries(block.events).map(([name, event]) => [name, event.description ?? ''])) }),
  props: Object.fromEntries(sortedEntries(block.props).map(([name, prop]) => [name, describeProp(prop)])),
})

// A component is used as a block is, given its props by name.
const describeComponent = (component: Definition): DescribedBlock => ({
  type: component.id,
  ...(component.name && { label: component.name }),
  props: Object.fromEntries(
    sortedEntries<ComponentProp>(component.props ?? {}).map(([name, { type, default: value, options, description }]) => [
      name,
      { type, default: value, ...(options && { options }), ...(description && { description }) },
    ]),
  ),
})

const describeField = ({ type, description, item, open }: FieldSpec): DescribedField => ({
  type,
  ...(description && { description }),
  ...(item && { item }),
  ...(open && { open: true }),
})

// A kit as plain JSON, for a model writing definitions; the library's `components` last, as they change most.
export function describeKit(kit: Kit, { components = [] }: { components?: readonly Definition[] } = {}): DescribedKit {
  const own = new Set(kit.tokens.map((token) => token.name))
  return {
    ...(kit.id && { id: kit.id }),
    blocks: sortedEntries(kit.blocks).map(describeBlock),
    sources: sortedEntries(kit.sources).map(([id, source]) => ({
      id,
      ...(source.label && { label: source.label }),
      ...(source.open && { open: true as const }),
      fields: Object.fromEntries(sortedEntries(source.fields ?? {}).map(([name, field]) => [name, describeField(field)])),
    })),
    themes: kit.themes.map((theme) => theme.id),
    tokens: kitTokens(kit).map(({ name, default: value, description }) => ({
      name: `--w-${name}`,
      default: value,
      ...(own.has(name) && { kit: true as const, ...(description && { description }) }),
    })),
    ...(kit.icons && {
      icons: { set: kit.icons.base ?? "the page's own", ...(kit.icons.custom && { own: Object.keys(kit.icons.custom).sort() }) },
    }),
    ...(components.length && { components: [...components].sort((a, b) => (a.id < b.id ? -1 : 1)).map(describeComponent) }),
  }
}
