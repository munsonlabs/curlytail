import type { ValueInScope, ValueType } from '@curlytail/core'
import { isComponentType } from '../model/blocks'

// `activeLabel` reads "Active label".
export const propLabel = (name: string): string =>
  name
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .replace(/^./, (first) => first.toUpperCase())

// The slot with no name: a built-in's body, a component's default.
export const slotLabel = (slot: string | undefined, container?: string): string =>
  slot ? propLabel(slot) : container && isComponentType(container) ? 'Default slot' : 'Body'

export const bindableFor = (values: readonly ValueInScope[], accepts: readonly ValueType[]): ValueInScope[] =>
  values.filter((value) => value.type !== 'action' && (accepts.includes(value.type) || value.open || value.type === 'any'))

export const actionsIn = (values: readonly ValueInScope[]): ValueInScope[] => values.filter((value) => value.type === 'action')

export const asItems = (values: readonly ValueInScope[]) =>
  values.map((value) => ({ label: value.path, value: value.path, description: value.description }))
